import { Link, NavLink, useNavigate } from "react-router-dom";
import Button from "./Button";

function NavItem({ to, children }) {
  return (
    <NavLink
      to={to}
      className={({ isActive }) =>
        `block rounded-xl px-3 py-2 text-sm transition ${
          isActive ? "bg-brand-50 text-brand-800" : "text-slate-700 hover:bg-slate-100"
        }`
      }
      end
    >
      {children}
    </NavLink>
  );
}

export default function Shell({ user, onLogout, children }) {
  const nav = useNavigate();
  return (
    <div className="app-shell">
      <div className="mx-auto max-w-6xl px-4 py-6">
        <div className="mb-6 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2">
            <div className="h-10 w-10 rounded-2xl bg-brand-600 text-white grid place-items-center font-bold">AI</div>
            <div>
              <div className="text-sm font-semibold text-slate-900">Job Portal</div>
              <div className="text-xs text-slate-500">AI Recommendation</div>
            </div>
          </Link>

          <div className="flex items-center gap-3">
            <div className="hidden sm:block text-right">
              <div className="text-sm font-semibold text-slate-900">{user?.name}</div>
              <div className="text-xs text-slate-500">{user?.role}</div>
            </div>
            <Button variant="ghost" onClick={() => { onLogout(); nav("/login"); }}>
              Logout
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-12 gap-6">
          <aside className="col-span-12 md:col-span-3">
            <div className="rounded-2xl border border-slate-200 bg-white p-3 shadow-sm">
              {user?.role === "freelancer" ? (
                <>
                  <NavItem to="/">Find Work</NavItem>
                  <NavItem to="/saved">Saved</NavItem>
                  <NavItem to="/applied">Applied</NavItem>
                  <NavItem to="/profile">Profile</NavItem>
                </>
              ) : (
                <>
                  <NavItem to="/">Dashboard</NavItem>
                  <NavItem to="/post-job">Post a Job</NavItem>
                  <NavItem to="/my-jobs">My Jobs</NavItem>
                </>
              )}
            </div>
          </aside>

          <main className="col-span-12 md:col-span-9">{children}</main>
        </div>
      </div>
    </div>
  );
}
