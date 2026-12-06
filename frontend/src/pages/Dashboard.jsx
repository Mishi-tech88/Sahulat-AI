import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Calendar, Wallet, MessageCircle, ArrowRight } from "lucide-react";
import { bookingApi, walletApi } from "../api/client";
import { useAuth } from "../context/AuthContext.jsx";

export default function Dashboard() {
  const { user } = useAuth();
  const [bookings, setBookings] = useState([]);
  const [wallet, setWallet] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([bookingApi.list(), walletApi.get()])
      .then(([b, w]) => {
        setBookings(b.data);
        setWallet(w.data);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <div>
      <h2 className="text-2xl font-bold text-sahulat-800 mb-1">
        Welcome, {user?.full_name || "there"} 👋
      </h2>
      <p className="text-gray-500 mb-6">Here's what's happening with your account.</p>

      <div className="grid sm:grid-cols-3 gap-4 mb-8">
        <div className="bg-white p-5 rounded-xl shadow-sm border">
          <Calendar className="w-6 h-6 text-sahulat-600 mb-2" />
          <p className="text-sm text-gray-500">Total Bookings</p>
          <p className="text-2xl font-bold">{loading ? "…" : bookings.length}</p>
        </div>
        <div className="bg-white p-5 rounded-xl shadow-sm border">
          <Wallet className="w-6 h-6 text-sahulat-600 mb-2" />
          <p className="text-sm text-gray-500">Wallet Balance</p>
          <p className="text-2xl font-bold">
            {loading ? "…" : wallet ? `PKR ${Number(wallet.balance).toFixed(0)}` : "—"}
          </p>
        </div>
        <Link
          to="/concierge"
          className="bg-sahulat-600 text-white p-5 rounded-xl shadow-sm hover:bg-sahulat-700 flex flex-col justify-between"
        >
          <MessageCircle className="w-6 h-6 mb-2" />
          <div>
            <p className="text-sm">Talk to AI Concierge</p>
            <p className="text-lg font-bold flex items-center gap-1">
              Open Chat <ArrowRight className="w-4 h-4" />
            </p>
          </div>
        </Link>
      </div>

      <div className="flex items-center justify-between mb-3">
        <h3 className="text-lg font-semibold">Recent Bookings</h3>
        {bookings.length > 0 && (
          <Link to="/bookings" className="text-sm text-sahulat-700 hover:underline">
            View all
          </Link>
        )}
      </div>

      {loading ? (
        <p className="text-gray-500">Loading…</p>
      ) : bookings.length === 0 ? (
        <div className="bg-white rounded-xl border p-8 text-center text-gray-500">
          No bookings yet.{" "}
          <Link to="/concierge" className="text-sahulat-700 hover:underline">
            Ask the concierge
          </Link>{" "}
          to book a service.
        </div>
      ) : (
        <div className="bg-white rounded-xl shadow-sm border divide-y">
          {bookings.slice(0, 5).map((b) => (
            <div key={b.id} className="p-4 flex justify-between items-center">
              <div>
                <p className="font-medium">{b.reference}</p>
                <p className="text-sm text-gray-500">
                  {new Date(b.slot_start).toLocaleString()}
                </p>
              </div>
              <span className="text-sm px-2 py-1 rounded bg-sahulat-50 text-sahulat-700 capitalize">
                {b.status}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}