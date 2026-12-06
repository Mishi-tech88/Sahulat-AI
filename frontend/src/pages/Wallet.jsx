import { useEffect, useState } from "react";
import { Wallet as WalletIcon, ArrowDown, ArrowUp, RefreshCw } from "lucide-react";
import { walletApi } from "../api/client";
import Skeleton from "../components/Skeleton.jsx";

export default function Wallet() {
  const [wallet, setWallet] = useState(null);
  const [tx, setTx] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([walletApi.get(), walletApi.transactions()])
      .then(([w, t]) => { setWallet(w.data); setTx(t.data); })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Wallet</h1>
        <p className="text-sm text-slate-500">Manage your simulated balance and transactions.</p>
      </div>

      {loading ? <Skeleton className="h-40" /> : (
        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-emerald-600 to-emerald-800 p-6 text-white shadow-lg">
          <div className="absolute -right-10 -top-10 h-40 w-40 rounded-full bg-white/10" />
          <div className="relative">
            <div className="mb-6 flex items-center justify-between">
              <WalletIcon className="h-8 w-8" />
              <span className="rounded-full bg-white/20 px-3 py-1 text-xs font-medium">{wallet?.currency || "PKR"}</span>
            </div>
            <p className="text-sm text-emerald-100">Available balance</p>
            <p className="text-4xl font-bold">{wallet ? Number(wallet.balance).toLocaleString("en-PK", { minimumFractionDigits: 2 }) : "—"}</p>
            <p className="mt-1 text-xs text-emerald-200">Simulated balance — no real currency</p>
          </div>
        </div>
      )}

      <div>
        <h2 className="mb-3 text-lg font-semibold text-slate-900">Transactions</h2>
        {loading ? <Skeleton className="h-40" /> : tx.length === 0 ? (
          <div className="card p-10 text-center">
            <RefreshCw className="mx-auto mb-3 h-10 w-10 text-slate-400" />
            <p className="font-medium text-slate-900">No transactions yet</p>
            <p className="text-sm text-slate-500">Payments made from your wallet will appear here.</p>
          </div>
        ) : (
          <div className="card divide-y divide-slate-100">
            {tx.map((t) => {
              const isDebit = t.amount < 0;
              return (
                <div key={t.id} className="flex items-center gap-3 p-4">
                  <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${
                    isDebit ? "bg-red-50 text-red-600" : "bg-emerald-50 text-emerald-600"
                  }`}>
                    {isDebit ? <ArrowUp className="h-5 w-5" /> : <ArrowDown className="h-5 w-5" />}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-mono text-sm font-medium text-slate-900">{t.reference}</p>
                    <p className="text-xs text-slate-500">{new Date(t.created_at).toLocaleString()}</p>
                  </div>
                  <div className="text-right">
                    <p className={`font-semibold ${isDebit ? "text-red-600" : "text-emerald-600"}`}>
                      {isDebit ? "−" : "+"} PKR {Math.abs(Number(t.amount)).toFixed(2)}
                    </p>
                    <p className="text-xs capitalize text-slate-500">{t.status}</p>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}