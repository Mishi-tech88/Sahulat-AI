import { useEffect, useState } from "react";
import { bookingApi } from "../api/client";

export default function MyBookings() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState("");

  const load = () => {
    setLoading(true);
    bookingApi
      .list()
      .then((r) => setBookings(r.data))
      .catch(() => setErr("Failed to load bookings"))
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  const cancel = async (id) => {
    if (!confirm("Cancel this booking?")) return;
    try {
      await bookingApi.cancel(id);
      load();
    } catch (e) {
      alert(e.response?.data?.detail || "Failed to cancel");
    }
  };

  return (
    <div>
      <h2 className="text-2xl font-bold text-sahulat-800 mb-6">My Bookings</h2>
      {loading ? (
        <p className="text-gray-500">Loading…</p>
      ) : err ? (
        <p className="text-red-600">{err}</p>
      ) : bookings.length === 0 ? (
        <div className="bg-white rounded-xl border p-8 text-center text-gray-500">
          No bookings yet.
        </div>
      ) : (
        <div className="bg-white rounded-xl shadow-sm border divide-y">
          {bookings.map((b) => (
            <div
              key={b.id}
              className="p-4 flex flex-col sm:flex-row justify-between sm:items-center gap-3"
            >
              <div>
                <p className="font-medium">{b.reference}</p>
                <p className="text-sm text-gray-500">
                  {new Date(b.slot_start).toLocaleString()} →{" "}
                  {new Date(b.slot_end).toLocaleString()}
                </p>
                <p className="text-sm font-medium mt-1">
                  PKR {Number(b.price_quoted).toFixed(0)}
                </p>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-sm px-2 py-1 rounded bg-sahulat-50 text-sahulat-700 capitalize">
                  {b.status}
                </span>
                {["pending", "confirmed"].includes(b.status) && (
                  <button
                    onClick={() => cancel(b.id)}
                    className="text-sm text-red-600 hover:underline"
                  >
                    Cancel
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