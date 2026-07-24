import { useLocation } from "react-router-dom";
import { useEffect } from "react";

export default function NotFound() {
  const location = useLocation();

  useEffect(() => {
    console.error("404:", location.pathname);
  }, [location.pathname]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-bg">
      <div className="text-center">
        <h1 className="mb-4 text-4xl text-text">404</h1>
        <p className="mb-4 text-text-muted">Page not found</p>
        <a href="/" className="text-text hover:text-accent transition-colors duration-150">
          Return home
        </a>
      </div>
    </div>
  );
}
