import {
  useContext,
  useState,
  type FormEvent,
  type FC,
  type ChangeEvent,
} from "react";

import { AppDataContext } from "../context/AppDataContext";
import { AuthContext } from "../context/AuthContext";

import ProjectCard from "../components/ProjectCard";
import FilterBar from "../components/FilterBar";

import Input from "../components/ui/Input";
import Button from "../components/ui/Button";

import type { Project, ProjectFilters } from "../types";

interface NewProjectInput {
  title: string;
  description: string;
  priority: "high" | "medium" | "low";
}

const Projects: FC = () => {
  const appCtx = useContext(AppDataContext);
  const authCtx = useContext(AuthContext);

  if (!appCtx) {
    throw new Error("Projects must be used within AppDataProvider");
  }

  if (!authCtx) {
    throw new Error("Projects must be used within AuthProvider");
  }

  const { projects, addProject } = appCtx;
  const { user } = authCtx;

  const isManager = user?.role === "manager";

  const [filters, setFilters] = useState<ProjectFilters>({});

  const [newProject, setNewProject] = useState<NewProjectInput>({
    title: "",
    description: "",
    priority: "medium",
  });

  const handleCreateProject = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!isManager) return;
    if (!newProject.title.trim()) return;

    const project: Project = {
      id: String(Date.now()),
      title: newProject.title,
      description: newProject.description,
      priority: newProject.priority,
      tasks: [],
      createdAt: new Date().toISOString(),
    };

    addProject(project);

    setNewProject({
      title: "",
      description: "",
      priority: "medium",
    });
  };

  const filteredProjects = projects.filter((project) => {
    const matchesPriority =
      !filters.priority || project.priority === filters.priority;

    const matchesSearch =
      !filters.search ||
      project.title.toLowerCase().includes(filters.search.toLowerCase());

    return matchesPriority && matchesSearch;
  });

  return (
    <div className="space-y-6">
      {isManager ? (
        <form
          onSubmit={handleCreateProject}
          className="p-4 bg-white border rounded shadow space-y-3"
        >
          <h2 className="text-lg font-semibold">Create Project</h2>

          <div>
            <label className="block mb-1 font-medium">Project Title</label>
            <Input
              value={newProject.title}
              onChange={(e: ChangeEvent<HTMLInputElement>) =>
                setNewProject({ ...newProject, title: e.target.value })
              }
            />
          </div>

          <div>
            <label className="block mb-1 font-medium">Description</label>
            <Input
              value={newProject.description}
              onChange={(e: ChangeEvent<HTMLInputElement>) =>
                setNewProject({ ...newProject, description: e.target.value })
              }
            />
          </div>

          <div>
            <label className="block mb-1 font-medium">Priority</label>
            <select
              value={newProject.priority}
              onChange={(e: ChangeEvent<HTMLSelectElement>) =>
                setNewProject({
                  ...newProject,
                  priority: e.target.value as "high" | "medium" | "low",
                })
              }
              className="p-2 border rounded w-full"
            >
              <option value="high">High</option>
              <option value="medium">Medium</option>
              <option value="low">Low</option>
            </select>
          </div>

          <Button type="submit">Create Project</Button>
        </form>
      ) : (
        <p className="text-sm text-gray-500 italic">
          Only managers can create new projects.
        </p>
      )}

      <FilterBar currentFilters={filters} onFilterChange={setFilters} />

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {filteredProjects.length === 0 ? (
          <p className="text-gray-500">No projects found.</p>
        ) : (
          filteredProjects.map((project) => (
            <ProjectCard key={project.id} project={project} />
          ))
        )}
      </div>
    </div>
  );
};

export default Projects;
