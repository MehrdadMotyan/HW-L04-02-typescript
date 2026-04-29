import { Routes, Route } from "react-router-dom";
import type { FC } from "react";

import ProtectedRoute from "../components/ProtectedRoute";
import MainLayout from "../layout/MainLayout";

import Login from "../pages/Login";
import Register from "../pages/Register";
import Projects from "../pages/Projects";
import ProjectDetails from "../pages/ProjectDetails";
import Users from "../pages/Users";

const AppRoutes: FC = () => {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      <Route
        path="/"
        element={
          <ProtectedRoute>
            <MainLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<Projects />} />
        <Route path="projects" element={<Projects />} />

        <Route path="projects/:projectId" element={<ProjectDetails />} />

        <Route path="users" element={<Users />} />
      </Route>
    </Routes>
  );
};

export default AppRoutes;
