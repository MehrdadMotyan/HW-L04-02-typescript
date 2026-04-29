import {
  createContext,
  useState,
  useEffect,
  ReactNode,
} from "react";
import { loadData, saveData } from "../utils/storage";
import { STORAGE_KEYS } from "../utils/constants";
import type { Project, Task, User, UserRole } from "../types";

interface AppDataContextType {
  projects: Project[];
  users: User[];

  addProject: (project: Project) => void;
  deleteProject: (id: string) => void;
  updateProject: (id: string, updatedFields: Partial<Project>) => void;

  addTask: (projectId: string, task: Task, currentUser: User | null) => void;
  updateTaskStatus: (
    projectId: string,
    taskId: string,
    newStatus: Task["status"],
    currentUser: User | null
  ) => void;
  deleteTask: (
    projectId: string,
    taskId: string,
    currentUser: User | null
  ) => void;

  addUser: (user: User) => void;
  updateUser: (userId: string, updatedFields: Partial<User>) => void;
  deleteUser: (userId: string) => void;
}

export const AppDataContext = createContext<
  AppDataContextType | undefined
>(undefined);

interface Props {
  children: ReactNode;
}

const normalizeId = (id: string | number) => String(id);

const normalizeRole = (role: UserRole | string | undefined): UserRole =>
  role === "manager" ? "manager" : "member";

export const AppDataProvider = ({ children }: Props) => {

  const [projects, setProjects] = useState<Project[]>(() => {
    return loadData<Project[]>(STORAGE_KEYS.PROJECTS) || [];
  });

  useEffect(() => {
    saveData(STORAGE_KEYS.PROJECTS, projects);
  }, [projects]);

  const [users, setUsers] = useState<User[]>(() => {
    const stored = loadData<User[]>(STORAGE_KEYS.APP_USERS) || [];

    return stored.map((u) => ({
      ...u,
      id: normalizeId(u.id),
      role: normalizeRole(u.role),
    }));
  });

  useEffect(() => {
    saveData(STORAGE_KEYS.APP_USERS, users);
  }, [users]);

  const isManager = (role?: UserRole) => role === "manager";

  const addProject = (project: Project) => {
    setProjects((prev) => [...prev, project]);
  };

  const deleteProject = (id: string) => {
    setProjects((prev) =>
      prev.filter((p) => normalizeId(p.id) !== normalizeId(id))
    );
  };

  const updateProject = (
    id: string,
    updatedFields: Partial<Project>
  ) => {
    setProjects((prev) =>
      prev.map((p) =>
        normalizeId(p.id) === normalizeId(id)
          ? { ...p, ...updatedFields }
          : p
      )
    );
  };

  const addTask = (
    projectId: string,
    task: Task,
    currentUser: User | null
  ) => {
    if (!isManager(currentUser?.role)) {
      console.warn("Only managers can create tasks");
      return;
    }

    setProjects((prev) =>
      prev.map((project) =>
        normalizeId(project.id) === normalizeId(projectId)
          ? {
              ...project,
              tasks: [...(project.tasks ?? []), task],
            }
          : project
      )
    );
  };

  const updateTaskStatus = (
    projectId: string,
    taskId: string,
    newStatus: Task["status"],
    currentUser: User | null
  ) => {
    setProjects((prev) =>
      prev.map((project) => {
        if (normalizeId(project.id) !== normalizeId(projectId))
          return project;

        const targetTask = project.tasks?.find(
          (task) => normalizeId(task.id) === normalizeId(taskId)
        );

        if (!targetTask) return project;

        const manager = isManager(currentUser?.role);
        const assignedToUser =
          normalizeId(targetTask.assignedUserId) ===
          normalizeId(currentUser?.id ?? "");

        if (!manager && !assignedToUser) {
          console.warn("Unauthorized status update attempt");
          return project;
        }

        return {
          ...project,
          tasks:
            project.tasks?.map((task) =>
              normalizeId(task.id) === normalizeId(taskId)
                ? {
                    ...task,
                    status: newStatus,
                    completedAt:
                      newStatus === "done"
                        ? new Date().toISOString()
                        : null,
                  }
                : task
            ) ?? [],
        };
      })
    );
  };

  const deleteTask = (
    projectId: string,
    taskId: string,
    currentUser: User | null
  ) => {
    setProjects((prev) =>
      prev.map((project) => {
        if (normalizeId(project.id) !== normalizeId(projectId))
          return project;

        const taskToDelete = project.tasks?.find(
          (task) => normalizeId(task.id) === normalizeId(taskId)
        );

        if (!taskToDelete) return project;

        const manager = isManager(currentUser?.role);
        const owner =
          normalizeId(taskToDelete.createdBy) ===
          normalizeId(currentUser?.id ?? "");

        if (!manager && !owner) {
          console.warn("Unauthorized delete attempt");
          return project;
        }

        return {
          ...project,
          tasks:
            project.tasks?.filter(
              (task) =>
                normalizeId(task.id) !== normalizeId(taskId)
            ) ?? [],
        };
      })
    );
  };


  const addUser = (user: User) => {
    const newUser: User = {
      id: normalizeId(user.id),
      name: user.name,
      email: user.email,
      role: normalizeRole(user.role),
    };

    setUsers((prev) => [...prev, newUser]);
  };

  const updateUser = (
    userId: string,
    updatedFields: Partial<User>
  ) => {
    setUsers((prev) =>
      prev.map((u) =>
        normalizeId(u.id) === normalizeId(userId)
          ? {
              ...u,
              ...updatedFields,
              role: updatedFields.role
                ? normalizeRole(updatedFields.role)
                : u.role,
            }
          : u
      )
    );
  };

  const deleteUser = (userId: string) => {
    setUsers((prev) =>
      prev.filter(
        (u) => normalizeId(u.id) !== normalizeId(userId)
      )
    );
  };

  return (
    <AppDataContext.Provider
      value={{
        projects,
        users,
        addProject,
        deleteProject,
        updateProject,
        addTask,
        updateTaskStatus,
        deleteTask,
        addUser,
        updateUser,
        deleteUser,
      }}
    >
      {children}
    </AppDataContext.Provider>
  );
};
