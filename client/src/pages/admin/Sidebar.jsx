import { LayoutDashboard, Library, UserRound } from "lucide-react";
import { NavLink, Outlet } from "react-router-dom";
import { useSelector } from "react-redux";

const sections = [
  ["/admin/dashboard", "Overview", LayoutDashboard],
  ["/admin/course", "Courses", Library],
  ["/admin/profile", "Profile", UserRound],
];

export default function Sidebar() {
  const user = useSelector(state => state.auth.user);
  return (
    <div className="bg-slate-50 dark:bg-slate-950 min-h-[90vh]">
      <div className="max-w-7xl mx-auto flex flex-col lg:flex-row gap-6 px-4 lg:px-8 py-6">
        <aside className="lg:w-56 shrink-0">
          <div className="lg:sticky lg:top-24">
            <p className="uppercase tracking-widest text-xs font-bold text-orange-700 dark:text-orange-300 mb-2">
              {user?.role === "admin" ? "Admin" : "Instructor"} studio
            </p>
            <h2 className="text-xl font-bold mb-5 truncate">{user?.name}</h2>
            <nav aria-label="Studio" className="grid grid-cols-3 lg:grid-cols-1 gap-1">
              {sections.map(([path, title, Icon]) => (
                <NavLink key={path} to={path} className={({isActive}) =>
                  "flex items-center justify-center lg:justify-start gap-2 px-2 lg:px-4 py-3 rounded-xl text-sm font-semibold " +
                  (isActive ? "bg-slate-900 text-white dark:bg-slate-700" : "hover:bg-slate-200 dark:hover:bg-slate-800")}>
                  <Icon size={17} className="hidden sm:block" />{title}
                </NavLink>
              ))}
            </nav>
          </div>
        </aside>
        <div className="min-w-0 flex-1"><Outlet /></div>
      </div>
    </div>
  );
}
