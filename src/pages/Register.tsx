import {
  useState,
  useContext,
  type FormEvent,
  type FC,
} from "react";
import { useNavigate, Link } from "react-router-dom";

import { AuthContext } from "../context/AuthContext";
import { AppDataContext } from "../context/AppDataContext";

import type { User } from "../types";

const Register: FC = () => {
  const authCtx = useContext(AuthContext);
  const appCtx = useContext(AppDataContext);

  if (!authCtx) {
    throw new Error("Register must be used within AuthProvider");
  }

  if (!appCtx) {
    throw new Error("Register must be used within AppDataProvider");
  }

  const { register } = authCtx;
  const { addUser } = appCtx;

  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<"manager" | "member" | "">("");

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!role) {
      alert("Please select your role.");
      return;
    }

    const success = register(email, password, role);

    if (!success) {
      alert("Email already registered.");
      return;
    }

    const name = email.split("@")[0] || "user";

    const newUser: User = {
      id: String(Date.now()),
      name,
      email,
      role,
    };

    addUser(newUser);

    alert("Registration successful! You can now login.");
    navigate("/login");
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-100">
      <form
        onSubmit={handleSubmit}
        className="bg-white p-6 rounded shadow w-80 flex flex-col gap-3"
      >
        <h2 className="text-xl font-bold text-center">Register</h2>

        <input
          type="email"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="border p-2 rounded"
          required
        />

        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="border p-2 rounded"
          required
        />

        <select
          value={role}
          onChange={(e) =>
            setRole(e.target.value as "manager" | "member" | "")
          }
          className="border p-2 rounded"
          required
        >
          <option value="">Select Role</option>
          <option value="manager">Manager</option>
          <option value="member">Member</option>
        </select>

        <button
          type="submit"
          className="bg-blue-600 text-white p-2 rounded hover:bg-blue-700"
        >
          Register
        </button>

        <p className="text-center mt-4 text-sm text-gray-600">
          Already have an account?{" "}
          <Link to="/login" className="text-blue-600 hover:underline">
            Login
          </Link>
        </p>
      </form>
    </div>
  );
};

export default Register;
