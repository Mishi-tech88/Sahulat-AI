import { useState, useRef, useEffect } from "react";
import { Send, Bot, User, Loader2, Sparkles } from "lucide-react";
import { chatApi } from "../api/client";
import ProviderCard from "../components/Chat/ProviderCard.jsx";
import AgentTracePanel from "../components/Chat/AgentTracePanel.jsx";

const SUGGESTIONS = [
  "Find a plumber in Gulshan tomorrow",
  "Mujhe kal electrician chahiye",
  "What is the cancellation policy?",
  "Book a dermatologist appointment",
  "Explain refund rules for late cancellation",
];

export default function Concierge() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [conversationId, setConversationId] = useState(null);
  const [trace, setTrace] = useState([]);
  const bottomRef = useRef(null);

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: "smooth" }); }, [messages, loading]);

  const send = async (text) => {
    const content = text ?? input;
    if (!content.trim() || loading) return;
    setMessages((m) => [...m, { role: "user", content }]);
    setInput(""); setLoading(true);
    try {
      const { data } = await chatApi.send({ message: content, conversation_id: conversationId });
      setConversationId(data.conversation_id);
      setTrace(data.tool_results || []);
      setMessages((m) => [...m, {
        role: "assistant", content: data.response,
        agent: data.agent_used, toolResults: data.tool_results || [],
      }]);
    } catch (e) {
      setMessages((m) => [...m, {
        role: "assistant",
        content: "I couldn't process that. Please verify the backend is running and OPENAI_API_KEY is set.",
      }]);
    } finally { setLoading(false); }
  };

  return (
    <div className="flex h-[calc(100vh-11rem)] overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
      <div className="flex flex-1 flex-col">
        <div className="border-b border-slate-200 p-4">
          <h1 className="flex items-center gap-2 text-lg font-bold text-slate-900">
            <Sparkles className="h-5 w-5 text-emerald-600" /> AI Concierge
          </h1>
          <p className="text-xs text-slate-500">English · اردو · Roman Urdu</p>
        </div>

        <div className="flex-1 space-y-4 overflow-y-auto p-4">
          {messages.length === 0 && (
            <div className="mx-auto mt-10 max-w-lg text-center">
              <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600">
                <Bot className="h-8 w-8" />
              </div>
              <p className="mb-1 font-semibold text-slate-900">How can I help you today?</p>
              <p className="mb-6 text-sm text-slate-500">Ask in any language — I understand English, Urdu, and Roman Urdu.</p>
              <div className="flex flex-wrap justify-center gap-2">
                {SUGGESTIONS.map((s) => (
                  <button key={s} onClick={() => send(s)}
                    className="rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-medium text-emerald-700 hover:bg-emerald-100">
                    {s}
                  </button>
                ))}
              </div>
            </div>
          )}

          {messages.map((m, i) => (
            <div key={i} className={`flex gap-2 ${m.role === "user" ? "justify-end" : ""}`}>
              {m.role === "assistant" && (
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-emerald-600 text-white">
                  <Bot className="h-4 w-4" />
                </div>
              )}
              <div className={`max-w-[80%] ${m.role === "user" ? "" : "flex-1"}`}>
                <div className={`rounded-2xl px-4 py-2.5 text-sm ${
                  m.role === "user"
                    ? "rounded-br-md bg-emerald-600 text-white"
                    : "rounded-bl-md bg-slate-100 text-slate-800"
                }`}>
                  <p className="whitespace-pre-wrap">{m.content}</p>
                </div>
                {m.toolResults?.map((t, j) => {
                  if (t.tool === "search_providers") return <ProviderCard key={j} providers={t.result} />;
                  return null;
                })}
                {m.agent && <p className="mt-1 text-xs italic text-slate-400">via {m.agent}</p>}
              </div>
              {m.role === "user" && (
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-slate-300 text-slate-700">
                  <User className="h-4 w-4" />
                </div>
              )}
            </div>
          ))}

          {loading && (
            <div className="flex items-center gap-2 text-sm text-emerald-600">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-emerald-100">
                <Loader2 className="h-4 w-4 animate-spin" />
              </div>
              Concierge is thinking…
            </div>
          )}
          <div ref={bottomRef} />
        </div>

        <div className="border-t border-slate-200 bg-white p-3">
          <div className="flex gap-2">
            <input value={input} onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && !e.shiftKey && send()}
              placeholder="Type your message…"
              className="input" disabled={loading} />
            <button onClick={() => send()} disabled={loading || !input.trim()} className="btn-primary">
              <Send className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      <AgentTracePanel events={trace} />
    </div>
  );
}