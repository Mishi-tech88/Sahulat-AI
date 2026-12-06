import { Activity, Wrench } from "lucide-react";

export default function AgentTracePanel({ events }) {
  if (!events || events.length === 0) {
    return (
      <aside className="hidden lg:block w-72 border-l bg-white p-4 text-sm text-gray-500">
        <p className="font-semibold text-gray-700 mb-2 flex items-center gap-2">
          <Activity className="w-4 h-4" /> Agent trace
        </p>
        <p>Send a message to see the agent execution trail here.</p>
      </aside>
    );
  }

  return (
    <aside className="hidden lg:block w-72 border-l bg-white p-4 text-sm overflow-y-auto">
      <p className="font-semibold text-gray-700 mb-3 flex items-center gap-2">
        <Activity className="w-4 h-4" /> Agent trace
      </p>
      <div className="space-y-2">
        {events.map((e, i) => (
          <div key={i} className="border rounded p-2 bg-gray-50">
            <p className="font-medium text-sahulat-700 flex items-center gap-1">
              <Wrench className="w-3 h-3" /> {e.tool || "tool"}
            </p>
            <pre className="text-xs text-gray-600 whitespace-pre-wrap break-all mt-1 max-h-32 overflow-auto">
              {typeof e.result === "string"
                ? e.result
                : JSON.stringify(e.result, null, 2).slice(0, 400)}
            </pre>
          </div>
        ))}
      </div>
    </aside>
  );
}