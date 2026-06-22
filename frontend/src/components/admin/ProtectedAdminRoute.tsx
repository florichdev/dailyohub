import { useEffect, useState } from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useAdminAuth } from '../../hooks/admin/useAdminAuth';

export default function ProtectedAdminRoute() {
  const { isAuthenticated, verifyToken } = useAdminAuth();
  const [isVerifying, setIsVerifying] = useState(true);
  const [isValid, setIsValid] = useState(false);

  useEffect(() => {
    const verify = async () => {
      if (isAuthenticated) {
        const valid = await verifyToken();
        setIsValid(valid);
      }
      setIsVerifying(false);
    };

    verify();
  }, [isAuthenticated, verifyToken]);

  if (isVerifying) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!isAuthenticated || !isValid) {
    return <Navigate to="/admin/login" replace />;
  }

  return <Outlet />;
}
