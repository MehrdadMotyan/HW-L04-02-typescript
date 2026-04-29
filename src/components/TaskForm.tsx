import {
  useContext,
  useState,
  useMemo,
  type ChangeEvent,
  type FormEvent,
  type FC,
} from "react";

import { AppDataContext } from "../context/AppDataContext";
import { AuthContext } from "../context/AuthContext";

import Input from "./ui/Input";
import Button from "./ui/Button";

import type { Task, User, PriorityValue } from "../types";

interface TaskFormProps {
  projectId: string;
}

interface TaskFormState {
  title: string;
  description: string;
  priority: PriorityValue;
  date: string;
  time: string;
  assignedUserId: string;
}

function toLocalDateTime(date: Date): { date: string; time: string } {
  const pad = (n: number) => String(n).padStart(2, "0");
  const d = new Date(date);

  return {
    date: `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`,
    time: `${pad(d.getHours())}:${pad(d.getMinutes())}`,
  };
}

const TaskForm: FC<TaskFormProps> = ({ projectId }) => {
  const appCtx = useContext(AppDataContext);
  if (!appCtx) {
    throw new Error("TaskForm must be used within AppDataProvider");
  }

  const authCtx = useContext(AuthContext);
  if (!authCtx) {
    throw new Error("TaskForm must be used within AuthProvider");
  }

  const { users, addTask } = appCtx;
  const { user } = authCtx;

  if (user?.role !== "manager") {
    return (
      <p className="text-sm text-gray-500 italic">
        Only managers can create tasks.
      </p>
    );
  }

  const normalizedUser: User = {
    id: String(user.id),
    name: user.name ?? "",
    email: user.email ?? "unknown@local",
    role: user.role,
  };

  const [task, setTask] = useState<TaskFormState>({
    title: "",
    description: "",
    priority: "medium",
    date: "",
    time: "",
    assignedUserId: "",
  });

  const minDate = useMemo(() => toLocalDateTime(new Date()).date, []);

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!task.title.trim()) {
      alert("Please enter the task title.");
      return;
    }

    if (!task.description.trim()) {
      alert("Please enter the task description.");
      return;
    }

    if (!task.assignedUserId) {
      alert("Please select a user.");
      return;
    }

    let normalizedDeadline: string | null = null;
    if (task.date && task.time) {
      const dt = new Date(`${task.date}T${task.time}:00`);
      if (!Number.isNaN(dt.getTime())) {
        normalizedDeadline = dt.toISOString();
      }
    }

    const newTask: Task = {
      id: String(Date.now()),
      title: task.title,
      description: task.description,
      priority: task.priority,
      deadline: normalizedDeadline,
      assignedUserId: task.assignedUserId,
      status: "todo",
      createdBy: normalizedUser.id,
      createdAt: new Date().toISOString(),
      completedAt: null,
    };

    addTask(projectId, newTask, normalizedUser);

    setTask({
      title: "",
      description: "",
      priority: "medium",
      date: "",
      time: "",
      assignedUserId: "",
    });
  };

  return (
    <form className="space-y-3" onSubmit={handleSubmit}>
      <label className="block font-medium mb-1" htmlFor="task-title">
        Task Title
      </label>
      <Input
        id="task-title"
        value={task.title}
        onChange={(e: ChangeEvent<HTMLInputElement>) =>
          setTask((prev) => ({ ...prev, title: e.target.value }))
        }
      />

      <label className="block font-medium mb-1" htmlFor="task-description">
        Task Description
      </label>
      <textarea
        id="task-description"
        value={task.description}
        onChange={(e: ChangeEvent<HTMLTextAreaElement>) =>
          setTask((prev) => ({ ...prev, description: e.target.value }))
        }
        className="w-full p-2 border rounded"
        rows={3}
      />

      <div>
        <label className="block mb-1 font-medium">Priority</label>
        <select
          value={task.priority}
          onChange={(e: ChangeEvent<HTMLSelectElement>) =>
            setTask((prev) => ({
              ...prev,
              priority: e.target.value as PriorityValue,
            }))
          }
          className="p-2 border rounded w-full"
        >
          <option value="high">High</option>
          <option value="medium">Medium</option>
          <option value="low">Low</option>
        </select>
      </div>

      <div>
        <label className="block mb-1 font-medium" htmlFor="deadline-date">
          Deadline Date
        </label>
        <input
          type="date"
          id="deadline-date"
          value={task.date}
          min={minDate}
          onChange={(e: ChangeEvent<HTMLInputElement>) =>
            setTask((prev) => ({ ...prev, date: e.target.value }))
          }
          className="p-2 border rounded w-full"
        />
      </div>

      <div>
        <label className="block mb-1 font-medium" htmlFor="deadline-time">
          Deadline Time
        </label>
        <input
          type="time"
          id="deadline-time"
          value={task.time}
          onChange={(e: ChangeEvent<HTMLInputElement>) =>
            setTask((prev) => ({ ...prev, time: e.target.value }))
          }
          className="p-2 border rounded w-full"
        />
      </div>

      <div>
        <label className="block mb-1 font-medium" htmlFor="assigned-user">
          Assigned User
        </label>
        <select
          id="assigned-user"
          value={task.assignedUserId}
          required
          onChange={(e: ChangeEvent<HTMLSelectElement>) =>
            setTask((prev) => ({ ...prev, assignedUserId: e.target.value }))
          }
          className="p-2 border rounded w-full"
        >
          <option value="">Select User</option>
          {users.map((u) => (
            <option key={u.id} value={u.id}>
              {u.name}
            </option>
          ))}
        </select>
      </div>

      <Button type="submit">Add Task</Button>
    </form>
  );
};

export default TaskForm;
