import { useState, useRef, useEffect } from "react";
import { Send, Bot, User, Loader2 } from "lucide-react";
import { chatApi } from "../api/client";
import ProviderCard from "../components/Chat/ProviderCard.jsx";
import AgentTracePanel from "../components/Chat/AgentTracePanel.jsx";

const SUGGESTIONS = [
  "Find a plumber in Gulshan tomorrow",
  "Mujhe kal electrician chahiye",
  "What is the cancellation policy?",
  "Book a dermatologist appointment",
  "Show my previous bookings",
];

export default function Concierge() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [conversationId, setConversationId] = useState(null);
  const [trace, setTrace] = useState([]);
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  const send = async (text) => {
    const content = text ?? input;
    if (!content.trim() || loading) return;
    setMessages((m) => [...m, { role: "user", content }]);
    setInput("");
    setLoading(true);
    try {
      const { data } = await chatApi.send({
        message: content,
        conversation_id: conversationId,
      });
      setConversationId(data.conversation_id);
      setTrace(data.tool_results || []);
      setMessages((m) => [
        ...m,
        {
          role: "assistant",
          content: data.response,
          agent: data.agent_used,
          toolResults: data.tool_results || [],
        },
      ]);
    } catch (e) {
      setMessages((m) => [
        ...m,
        {
          role: "assistant",
          content:
            "Something went wrong. Check that the backend is running and OPENAI_API_KEY is set.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex h-[calc(100vh-10rem)] border rounded-xl overflow-hidden bg-white shadow-sm">
      <div className="flex-1 flex flex-col">
        <div className="p-4 border-b">
          <h2 className="text-xl font-bold text-sahulat-800">AI Concierge</h2>
          <p className="text-xs text-gray-500">
            English · اردو · Roman Urdu
          </p>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {messages.length === 0 && (
            <div className="text-center text-gray-500 mt-10">
              <Bot className="w-14 h-14 mx-auto mb-3 text-sahulat-600" />
              <p className="font-medium text-gray-700">
                Ask me anything about home services or policies.
              </p>
              <div className="flex flex-wrap justify-center gap-2 mt-4 max-w-lg mx-auto">
                {SUGGESTIONS.map((s) => (
                  <button
                    key={s}
                    onClick={() => send(s)}
                    className="text-xs px-3 py-1.5 bg-sahulat-50 border border-sahulat-200 text-sahulat-700 rounded-full hover:bg-sahulat-100"
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
          )}

          {messages.map((m, i) => (
            <div
              key={i}
              className={`flex gap-2 ${m.role === "user" ? "justify-end" : ""}`}
            >
              {m.role === "assistant" && (
                <Bot className="w-7 h-7 text-sahulat-600 shrink-0 mt-1" />
              )}
              <div
                className={`rounded-lg px-4 py-2 max-w-[80%] ${
                  m.role === "user"
                    ? "bg-sahulat-600 text-white"
                    : "bg-gray-100 text-gray-800"
                }`}
              >
                <p className="whitespace-pre-wrap text-sm">{m.content}</p>

                {m.toolResults?.map((t, j) => {
                  if (t.tool === "search_providers") {
                    return <ProviderCard key={j} providers={t.result} />;
                  }
                  return null;
                })}

                {m.agent && (
                  <p className="text-xs mt-2 opacity-60 italic">
                    via {m.agent}
                  </p>
                )}
              </div>
              {m.role === "user" && (
                <User className="w-7 h-7 text-gray-500 shrink-0 mt-1" />
              )}
            </div>
          ))}

          {loading && (
            <div className="flex items-center gap-2 text-sahulat-600 text-sm">
              <Loader2 className="w-4 h-4 animate-spin" />
              Concierge is thinking…
            </div>
          )}

          <div ref={bottomRef} />
        </div>

        <div className="p-3 border-t flex gap-2 bg-white">
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && send()}
            placeholder="Type in English, Urdu, or Roman Urdu…"
            className="flex-1 border rounded-lg px-4 py-2 text-sm focus:outline-sahulat-500 focus:ring-2 focus:ring-sahulat-200"
          />
          <button
            onClick={() => send()}
            disabled={loading || !input.trim()}
            className="bg-sahulat-600 text-white px-4 py-2 rounded-lg hover:bg-sahulat-700 disabled:opacity-40"
          >
            <Send className="w-5 h-5" />
          </button>
        </div>
      </div>

      <AgentTracePanel events={trace} />
    </div>
  );
}