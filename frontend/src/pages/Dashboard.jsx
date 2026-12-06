import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Calendar, Wallet, MessageCircle, ArrowRight, TrendingUp } from "lucide-react";
import { bookingApi, walletApi } from "../api/client";
import { useAuth } from "../context/AuthContext.jsx";
import Skeleton from "../components/Skeleton.jsx";

export default function Dashboard() {
  const { user } = useAuth();
  const [bookings, setBookings] = useState([]);
  const [wallet, setWallet] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([bookingApi.list(), walletApi.get()])
      .then(([b, w]) => { setBookings(b.data); setWallet(w.data); })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const active = bookings.filter((b) => ["pending", "confirmed"].includes(b.status)).length;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Welcome back, {user?.full_name?.split(" ")[0] || "there"} 👋</h1>
        <p className="text-sm text-slate-500">Here's what's happening with your account.</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {loading ? (
          [1, 2, 3, 4].map((i) => <Skeleton key={i} className="h-28" />)
        ) : (
          <>
            <div className="card p-5">
              <div className="mb-2 flex items-center justify-between">
                <span className="text-xs font-medium uppercase tracking-wider text-slate-500">Total bookings</span>
                <Calendar className="h-4 w-4 text-emerald-600" />
              </div>
              <p className="text-3xl font-bold text-slate-900">{bookings.length}</p>
              <p className="text-xs text-slate-500">{active} active</p>
            </div>
            <div className="card p-5">
              <div className="mb-2 flex items-center justify-between">
                <span className="text-xs font-medium uppercase tracking-wider text-slate-500">Wallet</span>
                <Wallet className="h-4 w-4 text-emerald-600" />
              </div>
              <p className="text-3xl font-bold text-slate-900">
                {wallet ? `PKR ${Number(wallet.balance).toFixed(0)}` : "—"}
              </p>
              <p className="text-xs text-slate-500">Available balance</p>
            </div>
            <Link to="/concierge" className="card group p-5 transition hover:border-emerald-300 hover:shadow-md">
              <div className="mb-2 flex items-center justify-between">
                <span className="text-xs font-medium uppercase tracking-wider text-emerald-700">Concierge</span>
                <MessageCircle className="h-4 w-4 text-emerald-600" />
              </div>
              <p className="text-lg font-bold text-slate-900">Start chat</p>
              <p className="flex items-center gap-1 text-xs text-emerald-600 group-hover:gap-2 transition-all">
                Talk now <ArrowRight className="h-3 w-3" />
              </p>
            </Link>
            <div className="card p-5">
              <div className="mb-2 flex items-center justify-between">
                <span className="text-xs font-medium uppercase tracking-wider text-slate-500">Status</span>
                <TrendingUp className="h-4 w-4 text-emerald-600" />
              </div>
              <p className="text-3xl font-bold text-slate-900">{active}</p>
              <p className="text-xs text-slate-500">Upcoming appointments</p>
            </div>
          </>
        )}
      </div>

      <div>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-slate-900">Recent activity</h2>
          {bookings.length > 0 && (
            <Link to="/bookings" className="text-sm font-medium text-emerald-700 hover:underline">View all</Link>
          )}
        </div>
        {loading ? (
          <Skeleton className="h-32" />
        ) : bookings.length === 0 ? (
          <div className="card p-10 text-center">
            <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
              <Calendar className="h-6 w-6" />
            </div>
            <p className="mb-1 font-medium text-slate-900">No bookings yet</p>
            <p className="mb-4 text-sm text-slate-500">Ask the concierge to find a service</p>
            <Link to="/concierge" className="btn-primary">Open concierge</Link>
          </div>
        ) : (
          <div className="card divide-y divide-slate-100">
            {bookings.slice(0, 5).map((b) => (
              <div key={b.id} className="flex items-center justify-between p-4">
                <div>
                  <p className="font-medium text-slate-900">{b.reference}</p>
                  <p className="text-sm text-slate-500">{new Date(b.slot_start).toLocaleString()}</p>
                </div>
                <span className={`badge-${b.status === "confirmed" ? "green" : b.status === "cancelled" ? "red" : "yellow"}`}>
                  {b.status}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}