import {
  createContext,
  useState,
  useEffect,
  ReactNode,
} from "react";
import { loadData, saveData } from "../utils/storage";
import { STORAGE_KEYS } from "../utils/constants";
import { UserRole, AuthUserRecord, User } from "../types";

export interface AuthUser extends User {}

export interface AuthContextType {
  user: AuthUser | null;
  register: (email: string, password: string, role: string) => AuthUser | null;
  login: (email: string, password: string) => boolean;
  logout: () => void;
  changePassword: (userId: string, newPassword: string) => void;
  updateCurrentUserFields: (fields: Partial<AuthUser>) => void;
}

export const AuthContext = createContext<AuthContextType | undefined>(
  undefined
);

interface AuthProviderProps {
  children: ReactNode;
}

const normalizeRole = (role: string): UserRole => {
  return role === "manager" ? "manager" : "member";
};

export const AuthProvider = ({ children }: AuthProviderProps) => {
  const [user, setUser] = useState<AuthUser | null>(null);

  useEffect(() => {
    const storedUser = loadData<AuthUser>(STORAGE_KEYS.AUTH);
    if (storedUser) {
      setUser({
        ...storedUser,
        role: normalizeRole(storedUser.role),
      });
    }
  }, []);

  const register = (
    email: string,
    password: string,
    role: string
  ): AuthUser | null => {
    const authUsers =
      loadData<AuthUserRecord[]>(STORAGE_KEYS.AUTH_USERS) || [];

    if (authUsers.find((u) => u.email === email)) {
      return null;
    }

    const name = email.split("@")[0] || "user";
    const id = Date.now().toString();

    const newAuthUser: AuthUserRecord = {
      id,
      name,
      email,
      password,
      role: normalizeRole(role),
    };

    saveData(STORAGE_KEYS.AUTH_USERS, [...authUsers, newAuthUser]);

    const authUser: AuthUser = {
      id,
      name,
      email,
      role: normalizeRole(role),
    };

    return authUser;
  };

  const login = (email: string, password: string): boolean => {
    const authUsers =
      loadData<AuthUserRecord[]>(STORAGE_KEYS.AUTH_USERS) || [];

    const found = authUsers.find(
      (u) => u.email === email && u.password === password
    );

    if (!found) return false;

    const authUser: AuthUser = {
      id: found.id,
      name: found.name,
      email: found.email,
      role: normalizeRole(found.role),
    };

    setUser(authUser);
    saveData(STORAGE_KEYS.AUTH, authUser);

    return true;
  };

  const changePassword = (userId: string, newPassword: string) => {
    const authUsers =
      loadData<AuthUserRecord[]>(STORAGE_KEYS.AUTH_USERS) || [];

    const updated = authUsers.map((u) =>
      u.id === userId ? { ...u, password: newPassword } : u
    );

    saveData(STORAGE_KEYS.AUTH_USERS, updated);
  };

  const updateCurrentUserFields = (fields: Partial<AuthUser>) => {
    if (!user) return;

    const authUsers =
      loadData<AuthUserRecord[]>(STORAGE_KEYS.AUTH_USERS) || [];

    const updatedAuthUsers = authUsers.map((u) =>
      u.id === user.id
        ? {
            ...u,
            ...fields,
            role: fields.role ? normalizeRole(fields.role) : u.role,
          }
        : u
    );

    saveData(STORAGE_KEYS.AUTH_USERS, updatedAuthUsers);

    const updatedUser: AuthUser = {
      ...user,
      ...fields,
      role: fields.role ? normalizeRole(fields.role) : user.role,
    };

    setUser(updatedUser);
    saveData(STORAGE_KEYS.AUTH, updatedUser);
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem(STORAGE_KEYS.AUTH);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        register,
        login,
        logout,
        changePassword,
        updateCurrentUserFields,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};
