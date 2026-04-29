import React, {
  useContext,
  useEffect,
  useMemo,
  useState,
  type ChangeEvent,
  type FC,
} from "react";

import { AppDataContext } from "../context/AppDataContext";
import { AuthContext } from "../context/AuthContext";

import type { Task, User, TaskStatus } from "../types";

function formatDateTime(value: string | Date | null): string {
  if (!value) return "";
  const d = value instanceof Date ? value : new Date(value);
  if (isNaN(d.getTime())) return String(value);

  return d.toLocaleString("fa-IR", {
    hour12: false,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function diffInMinutes(from: Date, to: Date): number {
  return Math.round((to.getTime() - from.getTime()) / 60000);
}

function humanizeDuration(totalMinutes: number): string {
  const abs = Math.abs(totalMinutes);
  const days = Math.floor(abs / (60 * 24));
  const hours = Math.floor((abs % (60 * 24)) / 60);
  const minutes = abs % 60;

  if (days > 0) return `${days}d ${hours}h`;
  if (hours > 0) return `${hours}h ${minutes}m`;
  return `${minutes}m`;
}

const NEAR_THRESHOLD_MINUTES = 30;

interface TaskCardProps {
  projectId: string;
  task: Task;
}

const TaskCard: FC<TaskCardProps> = ({ projectId, task }) => {
  const appCtx = useContext(AppDataContext);
  if (!appCtx) throw new Error("TaskCard must be used within AppDataProvider");

  const authCtx = useContext(AuthContext);
  if (!authCtx) throw new Error("TaskCard must be used within AuthProvider");

  const { users, updateTaskStatus, deleteTask } = appCtx;
  const { user } = authCtx;

  const normalizedUser: User | null = user
    ? {
        id: String(user.id),
        name: user.name ?? "",
        role: user.role === "manager" || user.role === "member" ? user.role : "member",
        email: user.email ?? "unknown@local",
      }
    : null;

  const assignedUser = users?.find((u: User) => u.id === task.assignedUserId);

  const isManager = normalizedUser?.role === "manager";
  const isOwner = task.createdBy === normalizedUser?.id;
  const isAssignedToMe = task.assignedUserId === normalizedUser?.id;

  const canDelete = isManager || isOwner;
  const canChangeStatus = isManager || isAssignedToMe;

  const priorityColors: Record<Task["priority"], string> = {
    high: "bg-red-500 text-white",
    medium: "bg-yellow-500 text-black",
    low: "bg-green-500 text-white",
  };

  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 30000);
    return () => clearInterval(id);
  }, []);

  const deadlineDate = useMemo(() => {
    if (!task.deadline) return null;
    const d = new Date(task.deadline);
    return isNaN(d.getTime()) ? null : d;
  }, [task.deadline]);

  const statusInfo = useMemo(() => {
    if (!deadlineDate) return null;
    const minutesLeft = diffInMinutes(now, deadlineDate);

    if (minutesLeft < 0)
      return {
        label: `⚠️ Overdue by ${humanizeDuration(minutesLeft)}`,
        type: "overdue" as const,
      };

    if (minutesLeft <= NEAR_THRESHOLD_MINUTES)
      return {
        label: `⏳ ${humanizeDuration(minutesLeft)} left`,
        type: "near" as const,
      };

    return {
      label: `⏳ ${humanizeDuration(minutesLeft)} left`,
      type: "normal" as const,
    };
  }, [deadlineDate, now]);

  const deadlineClass = useMemo(() => {
    if (!statusInfo) return "";
    if (task.status === "done") return "bg-white";

    switch (statusInfo.type) {
      case "overdue":
        return "bg-red-50 border-red-300";
      case "near":
        return "bg-amber-50 border-amber-300";
      default:
        return "bg-white";
    }
  }, [statusInfo, task.status]);

  const handleStatusChange = (e: ChangeEvent<HTMLSelectElement>) => {
    const newStatus = e.target.value as TaskStatus;
    updateTaskStatus(projectId, task.id, newStatus, normalizedUser);
  };

  const handleDelete = () => {
    deleteTask(projectId, task.id, normalizedUser);
  };

  return (
    <div className={`p-4 border rounded shadow space-y-3 ${deadlineClass}`}>
      <div className="flex justify-between items-center">
        <h3 className="font-semibold text-lg">{task.title}</h3>

        <span
          className={`px-3 py-1 rounded text-sm ${
            priorityColors[task.priority]
          }`}
        >
          {task.priority.toUpperCase()}
        </span>
      </div>

      {task.status === "done" && (
        <span className="text-green-600 text-sm font-semibold">
          ✅ Completed
        </span>
      )}

      {deadlineDate && (
        <div className="flex flex-col gap-0.5">
          <p className="text-sm text-gray-600">
            Deadline: <strong>{formatDateTime(deadlineDate)}</strong>
          </p>

          {task.status !== "done" && statusInfo && (
            <p
              className={`text-sm font-medium ${
                statusInfo.type === "overdue"
                  ? "text-red-600"
                  : statusInfo.type === "near"
                  ? "text-amber-700"
                  : "text-gray-800"
              }`}
            >
              {statusInfo.label}
            </p>
          )}
        </div>
      )}

      {assignedUser ? (
        <p className="text-sm text-gray-700">
          Assigned to: <strong>{assignedUser.name}</strong>
        </p>
      ) : (
        <p className="text-sm text-gray-500 italic">No assigned user</p>
      )}

      {task.completedAt && (
        <p className="text-xs text-gray-500">
          Completed at: {formatDateTime(task.completedAt)}
        </p>
      )}

      <div className="flex flex-col gap-2 mt-3">
        <select
          value={task.status}
          disabled={!canChangeStatus}
          onChange={handleStatusChange}
          className={`p-2 border rounded ${
            !canChangeStatus ? "bg-gray-100 cursor-not-allowed" : ""
          }`}
        >
          <option value="todo">To Do</option>
          <option value="in-progress">In Progress</option>
          <option value="done">Done</option>
        </select>

        {!canChangeStatus && (
          <p className="text-xs text-gray-400">
            Only assigned user or managers can change status
          </p>
        )}

        {canDelete && (
          <button
            className="px-3 py-2 bg-red-500 text-white rounded hover:bg-red-600"
            onClick={handleDelete}
          >
            Delete
          </button>
        )}
      </div>
    </div>
  );
};

export default TaskCard;
