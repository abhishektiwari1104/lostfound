import { useState } from "react";
import { NavLink, useLocation } from "react-router-dom";
import { useAuthStore, useThemeStore } from "../store";
import {
  Home,
  Package,
  Backpack,
  PlusCircle,
  User,
  ShieldCheck,
  LogOut,
  Sun,
  Moon,
  Menu,
  X,
  MessageSquare,
  Search,
} from "lucide-react";

export default function Sidebar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { user, logout } = useAuthStore();
  const { theme, toggleTheme } = useThemeStore();
  const location = useLocation();

  const navItems = [
    { path: "/", icon: Home, label: "Home" },
    { path: "/lost", icon: Package, label: "Lost Items" },
    { path: "/found", icon: Backpack, label: "Found Items" },
    { path: "/add-lost", icon: PlusCircle, label: "Report Lost" },
    { path: "/add-found", icon: PlusCircle, label: "Report Found" },
    { path: "/my-posts", icon: User, label: "My Posts" },
    { path: "/claims", icon: MessageSquare, label: "Claims" },
    { path: "/profile", icon: Search, label: "Profile" },
  ];

  if (user?.role === "admin") {
    navItems.push({ path: "/admin", icon: ShieldCheck, label: "Admin" });
  }

  return (
    <>
      <button
        onClick={() => setMobileOpen(!mobileOpen)}
        className="lg:hidden fixed top-4 left-4 z-50 p-2 bg-slate-800 text-white rounded-lg"
      >
        {mobileOpen ? <X size={20} /> : <Menu size={20} />}
      </button>

      {mobileOpen && (
        <div
          className="lg:hidden fixed inset-0 bg-black/50 z-30"
          onClick={() => setMobileOpen(false)}
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-40 w-64 bg-slate-800 text-slate-100 flex flex-col transition-transform duration-300 lg:translate-x-0 ${mobileOpen ? "translate-x-0" : "-translate-x-full"}`}
      >
        <div className="p-6">
          <div className="flex items-center gap-3 mb-1">
            <Search className="text-primary-400" size={24} />
            <h1 className="text-xl font-bold">Lost & Found</h1>
          </div>
          <p className="text-xs text-slate-400 ml-9">Campus Portal</p>
        </div>

        <nav className="flex-1 px-4 space-y-1 overflow-y-auto">
          {navItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              onClick={() => setMobileOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors ${
                  isActive
                    ? "bg-primary-600 text-white"
                    : "text-slate-300 hover:bg-slate-700 hover:text-white"
                }`
              }
            >
              <item.icon size={18} />
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="p-4 border-t border-slate-700">
          <div className="flex items-center justify-between mb-4">
            <button
              onClick={toggleTheme}
              className="p-2 rounded-lg bg-slate-700 hover:bg-slate-600 transition-colors"
            >
              {theme === "light" ? <Moon size={18} /> : <Sun size={18} />}
            </button>
          </div>

          <NavLink
            to="/profile"
            className="flex items-center gap-3 p-3 rounded-lg hover:bg-slate-700 transition-colors"
          >
            <img
              src={
                user.avatar
                  ? `${import.meta.env.VITE_API_URL}/uploads/${user.avatar}`
                  : `https://ui-avatars.com/api/?name=${user.name}`
              }
              className="w-10 h-10 rounded-full"
            />
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium truncate">{user?.name}</p>
              <p className="text-xs text-slate-400 capitalize">{user?.role}</p>
            </div>
          </NavLink>

          <button
            onClick={logout}
            className="flex items-center gap-3 w-full px-3 py-2 mt-2 text-sm text-slate-300 hover:text-white hover:bg-slate-700 rounded-lg transition-colors"
          >
            <LogOut size={18} />
            Logout
          </button>
        </div>
      </aside>
    </>
  );
}
