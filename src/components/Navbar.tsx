import { Link } from "react-router-dom";
import { useContext } from "react";
import { AuthContext } from "../context/AuthContext";

const Navbar = () => {
  const authContext = useContext(AuthContext);

  if (!authContext) {
    throw new Error("Navbar must be used within an AuthProvider");
  }

  const { user, logout } = authContext;

  const isManager = user?.role === "manager";

  return (
    <nav className="bg-gray-800 text-white px-6 py-3 flex justify-between items-center">
      <h1 className="font-bold text-lg">Task Manager</h1>

      <div className="flex gap-4 items-center">
        <Link to="/projects" className="hover:underline">
          Projects
        </Link>

        {isManager && (
          <Link to="/users" className="hover:underline">
            Users
          </Link>
        )}

        {user && (
          <span className="text-sm bg-gray-700 px-3 py-1 rounded">
            {user.name} ({isManager ? "Manager" : "Member"})
          </span>
        )}

        <button
          onClick={logout}
          className="bg-red-500 px-3 py-1 rounded hover:bg-red-600"
        >
          Logout
        </button>
      </div>
    </nav>
  );
};

export default Navbar;
