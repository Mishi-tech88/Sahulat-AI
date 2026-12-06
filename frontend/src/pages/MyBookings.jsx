import { useEffect, useState } from "react";
import { Calendar, X } from "lucide-react";
import { bookingApi } from "../api/client";
import Skeleton from "../components/Skeleton.jsx";
import { toast } from "../components/Toast.jsx";

const FILTERS = ["all", "pending", "confirmed", "completed", "cancelled"];

export default function MyBookings() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all");

  const load = () => {
    setLoading(true);
    bookingApi.list().then((r) => setBookings(r.data)).catch(() => {}).finally(() => setLoading(false));
  };
  useEffect(load, []);

  const cancel = async (id) => {
    if (!confirm("Cancel this booking?")) return;
    try {
      await bookingApi.cancel(id);
      toast("Booking cancelled");
      load();
    } catch (e) {
      toast(e.response?.data?.detail || "Failed to cancel", "error");
    }
  };

  const filtered = filter === "all" ? bookings : bookings.filter((b) => b.status === filter);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">My bookings</h1>
        <p className="text-sm text-slate-500">Manage all your service bookings.</p>
      </div>

      <div className="flex flex-wrap gap-2">
        {FILTERS.map((f) => (
          <button key={f} onClick={() => setFilter(f)}
            className={`rounded-full px-3 py-1.5 text-xs font-medium capitalize transition ${
              filter === f ? "bg-emerald-600 text-white" : "bg-white text-slate-700 border border-slate-200 hover:bg-slate-50"
            }`}>
            {f}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="space-y-2">{[1, 2, 3].map((i) => <Skeleton key={i} className="h-24" />)}</div>
      ) : filtered.length === 0 ? (
        <div className="card p-12 text-center">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-400">
            <Calendar className="h-6 w-6" />
          </div>
          <p className="font-medium text-slate-900">No {filter === "all" ? "" : filter} bookings</p>
          <p className="text-sm text-slate-500">Your bookings will appear here.</p>
        </div>
      ) : (
        <div className="space-y-2">
          {filtered.map((b) => (
            <div key={b.id} className="card p-4">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex-1">
                  <div className="mb-1 flex items-center gap-2">
                    <p className="font-mono text-sm font-semibold text-slate-900">{b.reference}</p>
                    <span className={`badge-${b.status === "confirmed" ? "green" : b.status === "cancelled" ? "red" : b.status === "completed" ? "slate" : "yellow"}`}>
                      {b.status}
                    </span>
                  </div>
                  <p className="text-sm text-slate-600">
                    {new Date(b.slot_start).toLocaleString()} → {new Date(b.slot_end).toLocaleTimeString()}
                  </p>
                  <p className="mt-1 text-sm font-medium text-slate-900">PKR {Number(b.price_quoted).toFixed(0)}</p>
                </div>
                {["pending", "confirmed"].includes(b.status) && (
                  <button onClick={() => cancel(b.id)} className="btn-secondary text-red-600">
                    <X className="h-4 w-4" /> Cancel
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}