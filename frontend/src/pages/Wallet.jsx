import { useEffect, useState } from "react";
import { walletApi } from "../api/client";

export default function Wallet() {
  const [wallet, setWallet] = useState(null);
  const [tx, setTx] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([walletApi.get(), walletApi.transactions()])
      .then(([w, t]) => {
        setWallet(w.data);
        setTx(t.data);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <div>
      <h2 className="text-2xl font-bold text-sahulat-800 mb-6">Wallet</h2>

      <div className="bg-gradient-to-r from-sahulat-600 to-sahulat-700 text-white p-6 rounded-xl shadow mb-6">
        <p className="text-sm opacity-80">Available balance</p>
        <p className="text-4xl font-bold">
          {loading
            ? "…"
            : wallet
            ? `PKR ${Number(wallet.balance).toFixed(2)}`
            : "—"}
        </p>
        <p className="text-xs mt-1 opacity-75">
          Currency: {wallet?.currency || "PKR"}
        </p>
      </div>

      <h3 className="text-lg font-semibold mb-3">Transactions</h3>
      {loading ? (
        <p className="text-gray-500">Loading…</p>
      ) : tx.length === 0 ? (
        <div className="bg-white rounded-xl border p-8 text-center text-gray-500">
          No transactions yet. Pay for a booking to see entries here.
        </div>
      ) : (
        <div className="bg-white rounded-xl shadow-sm border divide-y">
          {tx.map((t) => (
            <div key={t.id} className="p-4 flex justify-between items-center">
              <div>
                <p className="font-medium font-mono text-sm">{t.reference}</p>
                <p className="text-xs text-gray-500">
                  {new Date(t.created_at).toLocaleString()}
                </p>
              </div>
              <div className="text-right">
                <p
                  className={
                    t.amount < 0
                      ? "text-red-600 font-semibold"
                      : "text-sahulat-600 font-semibold"
                  }
                >
                  {t.amount < 0 ? "−" : "+"} PKR{" "}
                  {Math.abs(Number(t.amount)).toFixed(2)}
                </p>
                <p className="text-xs text-gray-500 capitalize">
                  {t.type} · {t.status}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}