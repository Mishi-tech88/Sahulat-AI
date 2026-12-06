import { useAuth } from "../context/AuthContext.jsx";
import { User, Mail, Shield, Hash } from "lucide-react";

export default function Profile() {
  const { user } = useAuth();
  const rows = [
    { icon: User, label: "Full name", value: user?.full_name || "—" },
    { icon: Mail, label: "Email", value: user?.email || "—" },
    { icon: Shield, label: "Role", value: user?.role || "customer" },
    { icon: Hash, label: "User ID", value: user?.id, mono: true },
  ];
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Profile</h1>
        <p className="text-sm text-slate-500">Your account details.</p>
      </div>
      <div className="card p-6">
        <div className="mb-6 flex items-center gap-4">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 text-2xl font-bold text-emerald-700">
            {(user?.full_name || user?.email || "U").charAt(0).toUpperCase()}
          </div>
          <div>
            <p className="text-lg font-semibold text-slate-900">{user?.full_name}</p>
            <p className="text-sm text-slate-500">{user?.email}</p>
          </div>
        </div>
        <dl className="grid gap-4 sm:grid-cols-2">
          {rows.map(({ icon: Icon, label, value, mono }) => (
            <div key={label}>
              <dt className="mb-1 flex items-center gap-1 text-xs font-medium text-slate-500">
                <Icon className="h-3 w-3" /> {label}
              </dt>
              <dd className={`text-sm text-slate-900 ${mono ? "font-mono break-all text-xs" : ""}`}>{value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </div>
  );
}