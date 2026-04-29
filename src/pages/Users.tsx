import { useContext, useState, type FC } from "react";
import { AppDataContext } from "../context/AppDataContext";
import { AuthContext } from "../context/AuthContext";
import type { UserRole } from "../types";

const normalizeRole = (role: string | UserRole): UserRole =>
  role === "manager" ? "manager" : "member";

const Users: FC = () => {
  const appCtx = useContext(AppDataContext);
  const authCtx = useContext(AuthContext);

  if (!appCtx) throw new Error("Users must be used within AppDataProvider");
  if (!authCtx) throw new Error("Users must be used within AuthProvider");

  const { users, addUser, updateUser, deleteUser } = appCtx;
  const {
    user: currentUser,
    register,
    changePassword,
    updateCurrentUserFields,
  } = authCtx;

  if (!currentUser || currentUser.role !== "manager") {
    return (
      <div className="p-10 text-center text-red-600 font-bold text-2xl">
        ⛔ Access Denied: Managers Only
      </div>
    );
  }

  const [newName, setNewName] = useState("");
  const [newEmail, setNewEmail] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [newRole, setNewRole] = useState<UserRole>("member");

  const handleAddUser = () => {
    if (!newName || !newEmail || !newPassword) {
      alert("Please fill all fields");
      return;
    }

    const createdAuthUser = register(newEmail, newPassword, newRole);
    if (!createdAuthUser) {
      alert("Email already exists");
      return;
    }

    addUser({
      id: createdAuthUser.id,
      name: newName,
      email: newEmail,
      role: normalizeRole(newRole),
    });

    setNewName("");
    setNewEmail("");
    setNewPassword("");
    setNewRole("member");
  };

  const [editingUserId, setEditingUserId] = useState<string | null>(null);
  const [editName, setEditName] = useState("");
  const [editEmail, setEditEmail] = useState("");
  const [editPassword, setEditPassword] = useState("");
  const [editRole, setEditRole] = useState<UserRole>("member");

  const startEdit = (user: any) => {
    setEditingUserId(user.id);
    setEditName(user.name);
    setEditEmail(user.email);
    setEditRole(normalizeRole(user.role));
    setEditPassword("");
  };

  const handleUpdate = () => {
    if (!editingUserId) return;

    const normRole = normalizeRole(editRole);

    updateUser(editingUserId, {
      name: editName,
      email: editEmail,
      role: normRole,
    });

    if (editingUserId === currentUser.id) {
      updateCurrentUserFields({
        name: editName,
        email: editEmail,
        role: normRole,
      });
    }

    if (editPassword.trim()) {
      changePassword(editingUserId, editPassword);
    }

    setEditingUserId(null);
  };

  return (
    <div className="p-4 sm:p-6 max-w-6xl mx-auto">
      <h1 className="text-2xl font-bold mb-6">User Management</h1>

      <div className="bg-white p-4 sm:p-6 rounded-xl shadow border mb-8">
        <h2 className="text-lg font-semibold mb-4">Add New User</h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-5 gap-4">
          <input
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            placeholder="Name"
            className="border p-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400"
          />

          <input
            value={newEmail}
            onChange={(e) => setNewEmail(e.target.value)}
            placeholder="Email"
            className="border p-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400"
          />

          <input
            type="password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            placeholder="Password"
            className="border p-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400"
          />

          <select
            value={newRole}
            onChange={(e) => setNewRole(e.target.value as UserRole)}
            className="border p-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400"
          >
            <option value="member">Member</option>
            <option value="manager">Manager</option>
          </select>

          <button
            onClick={handleAddUser}
            className="bg-blue-600 hover:bg-blue-700 text-white rounded-lg px-4 py-2 transition"
          >
            Add User
          </button>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow border overflow-x-auto">
        <table className="min-w-[600px] w-full text-sm">
          <thead className="bg-gray-100 text-gray-600 uppercase text-xs">
            <tr>
              <th className="p-4 text-left">Name</th>
              <th className="p-4 text-left">Email</th>
              <th className="p-4 text-left">Role</th>
              <th className="p-4 text-center">Actions</th>
            </tr>
          </thead>

          <tbody className="divide-y">
            {users.map((u) => (
              <tr key={u.id} className="hover:bg-gray-50 transition">
                {editingUserId === u.id ? (
                  <>
                    <td className="p-3">
                      <input
                        value={editName}
                        onChange={(e) => setEditName(e.target.value)}
                        className="border p-2 rounded w-full"
                      />
                    </td>

                    <td className="p-3">
                      <input
                        value={editEmail}
                        onChange={(e) => setEditEmail(e.target.value)}
                        className="border p-2 rounded w-full"
                      />
                    </td>

                    <td className="p-3 space-y-2">
                      <select
                        value={editRole}
                        onChange={(e) =>
                          setEditRole(e.target.value as UserRole)
                        }
                        className="border p-2 rounded w-full"
                      >
                        <option value="member">Member</option>
                        <option value="manager">Manager</option>
                      </select>

                      <input
                        type="password"
                        placeholder="New password"
                        value={editPassword}
                        onChange={(e) => setEditPassword(e.target.value)}
                        className="border p-2 rounded w-full"
                      />
                    </td>

                    <td className="p-3 flex gap-2 justify-center">
                      <button
                        onClick={handleUpdate}
                        className="bg-green-600 hover:bg-green-700 text-white px-3 py-1 rounded"
                      >
                        Save
                      </button>

                      <button
                        onClick={() => setEditingUserId(null)}
                        className="bg-gray-400 hover:bg-gray-500 text-white px-3 py-1 rounded"
                      >
                        Cancel
                      </button>
                    </td>
                  </>
                ) : (
                  <>
                    <td className="p-4 font-medium text-gray-800">{u.name}</td>

                    <td className="p-4 text-gray-600">{u.email}</td>

                    <td className="p-4">
                      <span
                        className={`px-3 py-1 text-xs rounded-full font-medium
                        ${
                          u.role === "manager"
                            ? "bg-blue-100 text-blue-700"
                            : "bg-gray-100 text-gray-600"
                        }`}
                      >
                        {u.role}
                      </span>
                    </td>

                    <td className="p-4 flex gap-2 justify-center min-w-[130px]">
                      <button
                        onClick={() => startEdit(u)}
                        className="bg-yellow-400 hover:bg-yellow-500 text-white px-3 py-1 rounded"
                      >
                        Edit
                      </button>

                      <button
                        disabled={u.id === currentUser.id}
                        onClick={() => deleteUser(u.id)}
                        className="bg-red-500 hover:bg-red-600 text-white px-3 py-1 rounded 
                                   disabled:opacity-40 disabled:cursor-not-allowed"
                      >
                        Delete
                      </button>
                    </td>
                  </>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default Users;
