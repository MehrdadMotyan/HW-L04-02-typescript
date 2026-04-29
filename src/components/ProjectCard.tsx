import { useNavigate } from "react-router-dom";
import { useContext, useState, type ChangeEvent, type FC } from "react";

import { AppDataContext } from "../context/AppDataContext";
import { AuthContext } from "../context/AuthContext";
import type { Project } from "../types";

interface ProjectCardProps {
  project: Project;
}

const ProjectCard: FC<ProjectCardProps> = ({ project }) => {
  const navigate = useNavigate();

  const appDataCtx = useContext(AppDataContext);
  const authCtx = useContext(AuthContext);

  if (!appDataCtx) {
    throw new Error("ProjectCard must be used within AppDataProvider");
  }
  if (!authCtx) {
    throw new Error("ProjectCard must be used within AuthProvider");
  }

  const { deleteProject, updateProject } = appDataCtx;
  const { user } = authCtx;

  const isManager = user?.role === "manager";

  const [isEditing, setIsEditing] = useState(false);
  const [editTitle, setEditTitle] = useState(project.title);
  const [editDescription, setEditDescription] = useState(project.description);
  const [editPriority, setEditPriority] = useState<Project["priority"]>(
    project.priority
  );

  const handleDelete = () => {
    if (window.confirm(`Are you sure you want to delete "${project.title}"?`)) {
      deleteProject(project.id);
    }
  };

  const handleUpdate = () => {
    updateProject(project.id, {
      ...project,
      title: editTitle,
      description: editDescription,
      priority: editPriority,
    });
    setIsEditing(false);
  };

  const handleOpenProject = () => {
    navigate(`/projects/${project.id}`);
  };

  return (
    <div className="border rounded p-4 shadow">
      {isEditing ? (
        <div className="flex flex-col gap-2">
          <input
            className="border px-2 py-1"
            value={editTitle}
            onChange={(e: ChangeEvent<HTMLInputElement>) =>
              setEditTitle(e.target.value)
            }
          />

          <input
            className="border px-2 py-1"
            value={editDescription}
            onChange={(e: ChangeEvent<HTMLInputElement>) =>
              setEditDescription(e.target.value)
            }
          />

          <select
            className="border px-2 py-1"
            value={editPriority}
            onChange={(e: ChangeEvent<HTMLSelectElement>) =>
              setEditPriority(e.target.value as Project["priority"])
            }
          >
            <option value="high">High</option>
            <option value="medium">Medium</option>
            <option value="low">Low</option>
          </select>

          <div className="flex gap-2">
            <button
              type="button"
              className="bg-green-500 text-white px-3 py-1 rounded"
              onClick={handleUpdate}
            >
              Save
            </button>

            <button
              type="button"
              className="bg-gray-400 text-white px-3 py-1 rounded"
              onClick={() => setIsEditing(false)}
            >
              Cancel
            </button>
          </div>
        </div>
      ) : (
        <>
          <h2 className="text-xl font-bold">{project.title}</h2>

          <p className="mb-2">{project.description}</p>

          <p className="text-sm text-gray-600 mb-2">
            Priority: {project.priority}
          </p>

          <p className="text-sm text-gray-600 mb-3">
            Tasks: {project.tasks?.length ?? 0}
          </p>

          <div className="flex gap-2">
            <button
              className="bg-blue-500 text-white px-3 py-1 rounded"
              onClick={handleOpenProject}
            >
              Open Project
            </button>

            {isManager && (
              <>
                <button
                  className="bg-yellow-500 text-white px-3 py-1 rounded"
                  onClick={() => setIsEditing(true)}
                >
                  Edit
                </button>

                <button
                  className="bg-red-500 text-white px-3 py-1 rounded"
                  onClick={handleDelete}
                >
                  Delete
                </button>
              </>
            )}
          </div>
        </>
      )}
    </div>
  );
};

export default ProjectCard;
