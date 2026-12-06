import { NavLink, useNavigate } from "react-router-dom";
import {
  Home, MessageCircle, Calendar, Wallet, LifeBuoy, User, LogOut,
} from "lucide-react";
import { useAuth } from "../context/AuthContext.jsx";

const links = [
  { to: "/dashboard", icon: Home, label: "Dashboard" },
  { to: "/concierge", icon: MessageCircle, label: "Concierge" },
  { to: "/bookings", icon: Calendar, label: "My Bookings" },
  { to: "/wallet", icon: Wallet, label: "Wallet" },
  { to: "/support", icon: LifeBuoy, label: "Support" },
  { to: "/profile", icon: User, label: "Profile" },
];

export default function Layout({ children }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      <header className="bg-sahulat-700 text-white shadow">
        <div className="max-w-6xl mx-auto flex items-center justify-between px-4 py-3">
          <h1
            className="text-xl font-bold cursor-pointer"
            onClick={() => navigate("/dashboard")}
          >
            Sahulat AI
          </h1>
          <div className="flex items-center gap-3 text-sm">
            <span className="hidden sm:inline opacity-90">
              <User className="inline w-4 h-4 mr-1" />
              {user?.full_name || user?.email}
            </span>
            <button
              onClick={() => {
                logout();
                navigate("/login");
              }}
              className="bg-white text-sahulat-700 px-3 py-1 rounded font-medium hover:bg-sahulat-50"
            >
              <LogOut className="inline w-4 h-4 mr-1" />Logout
            </button>
          </div>
        </div>
      </header>

      <nav className="bg-white border-b shadow-sm">
        <div className="max-w-6xl mx-auto flex overflow-x-auto">
          {links.map(({ to, icon: Icon, label }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                `flex items-center gap-2 px-3 py-2 text-sm whitespace-nowrap border-b-2 transition-colors ${
                  isActive
                    ? "border-sahulat-600 text-sahulat-700 font-semibold"
                    : "border-transparent text-gray-600 hover:text-sahulat-700"
                }`
              }
            >
              <Icon className="w-4 h-4" />
              {label}
            </NavLink>
          ))}
        </div>
      </nav>

      <main className="flex-1 max-w-6xl w-full mx-auto p-4 sm:p-6">
        {children}
      </main>
    </div>
  );
}