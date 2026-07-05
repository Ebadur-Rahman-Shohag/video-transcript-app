import { Link, useLocation } from "react-router-dom";

export default function AppNav() {
  const location = useLocation();

  const linkClass = (path: string) =>
    `rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
      location.pathname === path
        ? "bg-blue-100 text-blue-700"
        : "text-gray-600 hover:bg-gray-100 hover:text-gray-900"
    }`;

  return (
    <nav className="border-b border-gray-200 bg-white">
      <div className="mx-auto flex max-w-6xl items-center gap-2 px-4 py-3">
        <span className="mr-4 text-sm font-semibold text-gray-900">
          Video Transcript App
        </span>
        <Link to="/" className={linkClass("/")}>
          Home
        </Link>
        <Link to="/history" className={linkClass("/history")}>
          History
        </Link>
      </div>
    </nav>
  );
}
