export type PriorityValue = "low" | "medium" | "high";

export type TaskStatus = "todo" | "doing" | "done";

export type UserRole = "manager" | "member";

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
}

export interface AuthUserRecord extends User {
  password: string;
}

export interface Task {
  id: string;
  title: string;
  description: string;
  status: TaskStatus;
  priority: PriorityValue;

  deadline: string | null;

  assignedUserId: string;

  createdBy: string;
  createdAt: string;

  completedAt: string | null;
}

export interface Project {
  id: string;
  title: string;
  description: string;
  priority: PriorityValue;

  createdAt?: string;

  tasks: Task[];
}

export interface ProjectFilters {
  priority?: PriorityValue;
  search?: string;
  deadlineFrom?: string;
  deadlineTo?: string;
}
