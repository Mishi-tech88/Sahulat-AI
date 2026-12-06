import { useAuth } from "../context/AuthContext.jsx";

export default function Profile() {
  const { user } = useAuth();

  return (
    <div>
      <h2 className="text-2xl font-bold text-sahulat-800 mb-6">Profile</h2>
      <div className="bg-white rounded-xl shadow-sm border p-6">
        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <p className="text-xs text-gray-500">Full name</p>
            <p className="font-medium">{user?.full_name || "—"}</p>
          </div>
          <div>
            <p className="text-xs text-gray-500">Email</p>
            <p className="font-medium">{user?.email || "—"}</p>
          </div>
          <div>
            <p className="text-xs text-gray-500">Role</p>
            <p className="font-medium capitalize">{user?.role || "customer"}</p>
          </div>
          <div>
            <p className="text-xs text-gray-500">User ID</p>
            <p className="font-mono text-xs break-all">{user?.id}</p>
          </div>
        </div>
      </div>
    </div>
  );
}