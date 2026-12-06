import { useEffect, useState } from "react";
import { CheckCircle2, AlertCircle, X } from "lucide-react";

let _setter = null;
export function toast(msg, kind = "success") {
  _setter?.({ msg, kind, id: Date.now() });
}

export default function ToastHost() {
  const [t, setT] = useState(null);
  useEffect(() => { _setter = setT; return () => { _setter = null; }; }, []);
  useEffect(() => {
    if (!t) return;
    const timer = setTimeout(() => setT(null), 4000);
    return () => clearTimeout(timer);
  }, [t]);
  if (!t) return null;
  const Icon = t.kind === "error" ? AlertCircle : CheckCircle2;
  return (
    <div className="fixed bottom-4 right-4 z-50 flex min-w-[280px] items-center gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 shadow-lg">
      <Icon className={`h-5 w-5 shrink-0 ${t.kind === "error" ? "text-red-500" : "text-emerald-600"}`} />
      <p className="flex-1 text-sm text-slate-800">{t.msg}</p>
      <button onClick={() => setT(null)} className="text-slate-400 hover:text-slate-600">
        <X className="h-4 w-4" />
      </button>
    </div>
  );
}