import React, { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import { onAuthStateChanged, getAuth } from "firebase/auth";

const ProtectedRoute = ({ children }) => {
  const auth = getAuth();
  const [user, setUser] = useState(null);
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setChecking(false);
    });

    return () => unsubscribe();
  }, [auth]);

  if (checking) {
    return (
      <div className="flex items-center justify-center h-screen text-lg font-semibold text-gray-700">
        Checking authentication...
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/"  />;
  }

  return children;
};

export default ProtectedRoute;
