import { useEffect, useContext, useRef } from "react";
import { AppDataContext } from "../context/AppDataContext";
import { AuthContext } from "../context/AuthContext";
import { toast } from "react-toastify";
import type { ToastOptions } from "react-toastify";
import type { Project, Task } from "../types";

const REMINDER_OFFSET_MINUTES = 10000;
const CHECK_INTERVAL = 5000;

const persistentToast: ToastOptions = {
  autoClose: false,
  closeOnClick: false,
  draggable: false,
  pauseOnHover: true,
};

const BLOCKED_ROUTES = ["/login", "/register"];

const useTaskReminder = (): void => {
  const dataCtx = useContext(AppDataContext);
  const authCtx = useContext(AuthContext);

  if (!dataCtx || !authCtx) {
    throw new Error("useTaskReminder must be used within providers");
  }

  const { projects } = dataCtx;
  const { user } = authCtx;

  const notifiedTasksRef = useRef<Set<string>>(new Set());

  const isBlockedRoute = (): boolean => {
    const path = window.location.pathname.toLowerCase();
    return BLOCKED_ROUTES.some((r) => path.startsWith(r));
  };

  const checkReminders = (): void => {
    if (!user || !projects) return;
    if (isBlockedRoute()) return;

    const now = new Date();

    projects.forEach((project: Project) => {
      project.tasks.forEach((task: Task) => {
        if (!task.deadline || task.status === "done") return;
        if (String(task.assignedUserId) !== String(user.id)) return;

        const deadline = new Date(task.deadline);
        if (isNaN(deadline.getTime())) return;

        const reminderTime = new Date(
          deadline.getTime() - REMINDER_OFFSET_MINUTES * 60000
        );

        const taskKey = `${task.id}-${deadline.getTime()}`;

        if (now >= reminderTime && !notifiedTasksRef.current.has(taskKey)) {
          if (task.priority === "high") {
            toast.error(`⏰ تسک مهم: ${task.title}`, {
              ...persistentToast,
              toastId: taskKey,
            });
          } else {
            toast.warning(`یادآوری: ${task.title}`, {
              ...persistentToast,
              toastId: taskKey,
            });
          }

          notifiedTasksRef.current.add(taskKey);
        }
      });
    });
  };

  useEffect(() => {
    if (!user) return;

    const interval = setInterval(checkReminders, CHECK_INTERVAL);
    checkReminders();

    return () => clearInterval(interval);
  }, [projects, user]);

  useEffect(() => {
    const handleVisibility = () => {
      if (document.visibilityState === "visible") {
        checkReminders();
      }
    };

    document.addEventListener("visibilitychange", handleVisibility);

    return () => {
      document.removeEventListener("visibilitychange", handleVisibility);
    };
  }, [projects, user]);
};

export default useTaskReminder;
