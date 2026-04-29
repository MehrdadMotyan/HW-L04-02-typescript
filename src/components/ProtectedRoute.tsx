import { useContext, type ReactNode, FC } from "react";
import { Navigate } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";

interface ProtectedRouteProps {
  children: ReactNode;
}

const ProtectedRoute: FC<ProtectedRouteProps> = ({ children }) => {
  const authCtx = useContext(AuthContext);

  if (!authCtx) {
    throw new Error("ProtectedRoute must be used within AuthProvider");
  }

  const { user } = authCtx;

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return <>{children}</>;
};

export default ProtectedRoute;
