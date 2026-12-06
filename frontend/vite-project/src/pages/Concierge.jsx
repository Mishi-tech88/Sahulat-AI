import { useState, useRef, useEffect } from "react";
import { Send, Bot, User, Loader2 } from "lucide-react";
import { chatApi } from "../api/client";
import ProviderCard from "../components/Chat/ProviderCard";
import AgentTracePanel from "../components/Chat/AgentTracePanel";

export default function Concierge() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [conversationId, setConversationId] = useState(null);
  const [trace, setTrace] = useState([]);
  const bottomRef = useRef(null);

  useEffect(() => bottomRef.current?.scrollIntoView({ behavior: "smooth" }), [messages]);

  const send = async () => {
    if (!input.trim() || loading) return;
    const userMsg = { role: "user", content: input };
    setMessages((m) => [...m, userMsg]);
    setInput("");
    setLoading(true);
    try {
      const { data } = await chatApi.post("/", { message: input, conversation_id: conversationId });
      setConversationId(data.conversation_id);
      setMessages((m) => [...m, { role: "assistant", content: data.response, toolResults: data.tool_results }]);
      setTrace(data.tool_results || []);
    } catch (e) {
      setMessages((m) => [...m, { role: "assistant", content: "Something went wrong. Please try again." }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex h-[calc(100vh-4rem)]">
      <div className="flex-1 flex flex-col max-w-3xl mx-auto p-4">
        <h1 className="text-2xl font-semibold text-emerald-800 mb-4">AI Concierge</h1>
        <div className="flex-1 overflow-y-auto space-y-4">
          {messages.length === 0 && (
            <div className="text-center text-gray-500 mt-20">
              <Bot className="w-12 h-12 mx-auto mb-2 text-emerald-600" />
              <p>Ask me to find a plumber, book a doctor, or explain a policy.</p>
              <p className="text-sm mt-1">Try: "Mujhe kal Gulshan mein electrician chahiye"</p>
            </div>
          )}
          {messages.map((m, i) => (
            <div key={i} className={`flex gap-3 ${m.role === "user" ? "justify-end" : ""}`}>
              {m.role === "assistant" && <Bot className="w-6 h-6 text-emerald-600 shrink-0" />}
              <div className={`rounded-lg px-4 py-2 max-w-[80%] ${m.role === "user" ? "bg-emerald-600 text-white" : "bg-gray-100"}`}>
                <p className="whitespace-pre-wrap">{m.content}</p>
                {m.toolResults?.map((t, j) =>
                  t.tool === "search_providers" ? <ProviderCard key={j} data={t.result} /> : null
                )}
              </div>
              {m.role === "user" && <User className="w-6 h-6 text-gray-600 shrink-0" />}
            </div>
          ))}
          {loading && <Loader2 className="w-5 h-5 animate-spin text-emerald-600 mx-auto" />}
          <div ref={bottomRef} />
        </div>
        <div className="mt-4 flex gap-2">
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && send()}
            placeholder="Type in English, Urdu, or Roman Urdu..."
            className="flex-1 border rounded-lg px-4 py-2 focus:outline-emerald-500"
          />
          <button onClick={send} className="bg-emerald-600 text-white px-4 py-2 rounded-lg hover:bg-emerald-700">
            <Send className="w-5 h-5" />
          </button>
        </div>
      </div>
      <AgentTracePanel events={trace} />
    </div>
  );
}