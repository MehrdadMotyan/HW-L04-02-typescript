import { useParams } from "react-router-dom";
import {
  useContext,
  useState,
  useMemo,
  type ChangeEvent,
  type FC,
} from "react";
import { AppDataContext } from "../context/AppDataContext";
import { AuthContext } from "../context/AuthContext";
import { type Project, type Task, type User } from "../types";

import TaskForm from "../components/TaskForm";
import TaskCard from "../components/TaskCard";

interface Filters {
  status: string;
  search: string;
  priority: string;
  assignedUserId: string;
  deadlineFrom: string;
  deadlineTo: string;
}

const ProjectDetails: FC = () => {
  const params = useParams<{ projectId: string }>();
  const appCtx = useContext(AppDataContext);
  const authCtx = useContext(AuthContext);

  if (!appCtx) throw new Error("ProjectDetails must be used within AppDataProvider");
  if (!authCtx) throw new Error("ProjectDetails must be used within AuthProvider");

  const { projects, users } = appCtx;
  const { user } = authCtx;

  const projectIdStr = params.projectId ?? "";

  const project: Project | undefined = useMemo(() => {
    return projects.find((p) => p.id === projectIdStr);
  }, [projects, projectIdStr]);

  const [filters, setFilters] = useState<Filters>({
    status: "",
    search: "",
    priority: "",
    assignedUserId: "",
    deadlineFrom: "",
    deadlineTo: "",
  });

  if (!project) return <p className="text-gray-600">Project not found.</p>;

  const tasks: Task[] = project.tasks ?? [];

  const filteredTasks = useMemo(() => {
    return tasks.filter((task: Task) => {
      const matchesStatus = !filters.status || task.status === filters.status;
      const matchesPriority = !filters.priority || task.priority === filters.priority;
      const matchesAssigned =
        !filters.assignedUserId || task.assignedUserId === filters.assignedUserId;
      const matchesSearch =
        !filters.search || task.title.toLowerCase().includes(filters.search.toLowerCase());
      const matchesDeadlineFrom =
        !filters.deadlineFrom || (task.deadline && task.deadline >= filters.deadlineFrom);
      const matchesDeadlineTo =
        !filters.deadlineTo || (task.deadline && task.deadline <= filters.deadlineTo);

      return (
        matchesStatus &&
        matchesPriority &&
        matchesAssigned &&
        matchesSearch &&
        matchesDeadlineFrom &&
        matchesDeadlineTo
      );
    });
  }, [tasks, filters]);

  const isManager = user?.role === "manager";

  const completedTasks = tasks.filter((t) => t.status === "done").length;
  const progress =
    tasks.length === 0 ? 0 : Math.round((completedTasks / tasks.length) * 100);

  const priorityColor: Record<Project["priority"], string> = {
    high: "bg-red-100 text-red-600",
    medium: "bg-yellow-100 text-yellow-600",
    low: "bg-green-100 text-green-600",
  };

  return (
    <div className="space-y-6">
      <div className="p-6 bg-white border rounded-xl shadow-sm space-y-4">
        <div className="flex justify-between items-start">
          <div>
            <h1 className="text-2xl font-bold">{project.title}</h1>
            <p className="text-gray-600 mt-1">{project.description}</p>

            {project.createdAt && (
              <p className="text-sm text-gray-400 mt-2">
                Created on {new Date(project.createdAt).toLocaleDateString()}
              </p>
            )}
          </div>

          <span
            className={`px-3 py-1 text-sm rounded-full font-medium ${priorityColor[project.priority]}`}
          >
            {project.priority}
          </span>
        </div>

        <div className="flex justify-between text-sm text-gray-500">
          <span>{tasks.length} Tasks</span>
          <span>{progress}% Completed</span>
        </div>

        <div className="w-full bg-gray-200 rounded-full h-2">
          <div
            className="bg-blue-500 h-2 rounded-full transition-all duration-500"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      <div className="p-4 bg-white border rounded-xl shadow-sm space-y-5">

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Search Tasks
          </label>

          <input
            className="w-full md:w-96 p-2.5 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
            placeholder="Search by title..."
            value={filters.search}
            onChange={(e: ChangeEvent<HTMLInputElement>) =>
              setFilters({ ...filters, search: e.target.value })
            }
          />
        </div>

        <div>
          <p className="text-sm font-medium text-gray-700 mb-2">Filters</p>

          <div className="flex flex-wrap gap-3">

            <select
              className="px-3 py-2 border rounded-lg"
              value={filters.status}
              onChange={(e: ChangeEvent<HTMLSelectElement>) =>
                setFilters({ ...filters, status: e.target.value })
              }
            >
              <option value="">All Status</option>
              <option value="todo">Todo</option>
              <option value="doing">Doing</option>
              <option value="done">Done</option>
            </select>

            <select
              className="px-3 py-2 border rounded-lg"
              value={filters.priority}
              onChange={(e: ChangeEvent<HTMLSelectElement>) =>
                setFilters({ ...filters, priority: e.target.value })
              }
            >
              <option value="">All Priority</option>
              <option value="high">High</option>
              <option value="medium">Medium</option>
              <option value="low">Low</option>
            </select>

            <select
              className="px-3 py-2 border rounded-lg"
              value={filters.assignedUserId}
              onChange={(e: ChangeEvent<HTMLSelectElement>) =>
                setFilters({ ...filters, assignedUserId: e.target.value })
              }
            >
              <option value="">All Users</option>
              {users.map((u: User) => (
                <option key={u.id} value={u.id}>
                  {u.name}
                </option>
              ))}
            </select>

            <input
              type="date"
              className="px-3 py-2 border rounded-lg"
              value={filters.deadlineFrom}
              onChange={(e: ChangeEvent<HTMLInputElement>) =>
                setFilters({ ...filters, deadlineFrom: e.target.value })
              }
            />

            <input
              type="date"
              className="px-3 py-2 border rounded-lg"
              value={filters.deadlineTo}
              onChange={(e: ChangeEvent<HTMLInputElement>) =>
                setFilters({ ...filters, deadlineTo: e.target.value })
              }
            />

          </div>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {filteredTasks.length === 0 ? (
          <div className="p-6 bg-gray-50 border rounded-lg text-center text-gray-500">
            <p className="text-lg font-medium mb-1">No tasks found</p>
            <p className="text-sm">Try adjusting filters or create a new task.</p>
          </div>
        ) : (
          filteredTasks.map((task: Task) => (
            <TaskCard key={task.id} task={task} projectId={project.id} />
          ))
        )}
      </div>

      <div className="p-6 bg-white border rounded-xl shadow-sm space-y-4">
        {isManager && (
          <div className="flex items-center gap-2">
            <span className="text-xl">➕</span>
            <h3 className="text-lg font-semibold">Add New Task</h3>
          </div>
        )}

        <TaskForm projectId={project.id} />
      </div>
    </div>
  );
};

export default ProjectDetails;
