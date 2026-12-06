import { Activity, Wrench } from "lucide-react";

export default function AgentTracePanel({ events }) {
  if (!events?.length) {
    return (
      <aside className="hidden w-80 shrink-0 border-l border-slate-200 bg-white p-4 lg:block">
        <p className="mb-2 flex items-center gap-2 text-sm font-semibold text-slate-700">
          <Activity className="h-4 w-4" /> Agent trace
        </p>
        <p className="text-xs text-slate-500">
          Send a message to see the agent's tool calls and decisions here.
        </p>
      </aside>
    );
  }
  return (
    <aside className="hidden w-80 shrink-0 overflow-y-auto border-l border-slate-200 bg-white p-4 lg:block">
      <p className="mb-3 flex items-center gap-2 text-sm font-semibold text-slate-700">
        <Activity className="h-4 w-4" /> Agent trace
      </p>
      <div className="space-y-2">
        {events.map((e, i) => (
          <div key={i} className="rounded-lg border border-slate-200 bg-slate-50 p-2">
            <p className="flex items-center gap-1 text-xs font-semibold text-emerald-700">
              <Wrench className="h-3 w-3" /> {e.tool || "tool"}
            </p>
            <pre className="mt-1 max-h-32 overflow-auto whitespace-pre-wrap break-all text-[11px] text-slate-600">
              {typeof e.result === "string" ? e.result : JSON.stringify(e.result, null, 2).slice(0, 400)}
            </pre>
          </div>
        ))}
      </div>
    </aside>
  );
}