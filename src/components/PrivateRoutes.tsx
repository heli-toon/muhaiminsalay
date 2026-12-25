import { Navigate } from "react-router-dom";
import { useAuth, isAdminEmail } from "../context/AuthContext";

import { type ReactNode } from "react";

const PrivateRoute = ({ children }: { children: ReactNode }) => {
  const auth = useAuth();

  if (!auth || auth.loading) {
    return null;
  }

  return auth.currentUser && isAdminEmail(auth.currentUser.email)
    ? children
    : <Navigate to="/login" replace />;
};

export default PrivateRoute;
