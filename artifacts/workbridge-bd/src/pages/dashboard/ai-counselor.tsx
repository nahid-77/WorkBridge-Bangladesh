import { useState, useRef, useEffect } from "react";
import { useAuth } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Loader2, Send, Plus, Trash2, MessageSquare, Sparkles, ChevronDown } from "lucide-react";

interface Message {
  id?: number;
  role: "user" | "assistant";
  content: string;
}

interface Conversation {
  id: number;
  title: string;
  createdAt: string;
}

const STARTERS = [
  "How do I write a strong CV for the Bangladeshi job market?",
  "What skills should I learn to get a job in the IT sector in Dhaka?",
  "I'm an RMG worker. How can I move into a supervisory role?",
  "How do I prepare for a BCS exam alongside a full-time job?",
  "What are the best freelancing platforms for Bangladeshis?",
  "I just finished HSC. What career paths should I consider?",
];

function MarkdownText({ text }: { text: string }) {
  const lines = text.split("\n");
  const elements: React.ReactNode[] = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];
    if (line.startsWith("### ")) {
      elements.push(<h3 key={i} className="font-bold text-sm mt-3 mb-1">{line.slice(4)}</h3>);
    } else if (line.startsWith("## ")) {
      elements.push(<h2 key={i} className="font-bold text-base mt-3 mb-1">{line.slice(3)}</h2>);
    } else if (line.startsWith("**") && line.endsWith("**")) {
      elements.push(<p key={i} className="font-semibold text-sm">{line.slice(2, -2)}</p>);
    } else if (line.startsWith("- ") || line.startsWith("* ")) {
      const items: string[] = [];
      while (i < lines.length && (lines[i].startsWith("- ") || lines[i].startsWith("* "))) {
        items.push(lines[i].slice(2));
        i++;
      }
      elements.push(
        <ul key={`ul-${i}`} className="list-disc list-inside space-y-0.5 my-1.5 ml-1">
          {items.map((item, idx) => (
            <li key={idx} className="text-sm leading-relaxed"
              dangerouslySetInnerHTML={{ __html: item.replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>") }}
            />
          ))}
        </ul>
      );
      continue;
    } else if (/^\d+\. /.test(line)) {
      const items: string[] = [];
      while (i < lines.length && /^\d+\. /.test(lines[i])) {
        items.push(lines[i].replace(/^\d+\. /, ""));
        i++;
      }
      elements.push(
        <ol key={`ol-${i}`} className="list-decimal list-inside space-y-0.5 my-1.5 ml-1">
          {items.map((item, idx) => (
            <li key={idx} className="text-sm leading-relaxed"
              dangerouslySetInnerHTML={{ __html: item.replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>") }}
            />
          ))}
        </ol>
      );
      continue;
    } else if (line.trim() === "") {
      if (elements.length > 0) elements.push(<div key={i} className="h-1.5" />);
    } else {
      elements.push(
        <p key={i} className="text-sm leading-relaxed"
          dangerouslySetInnerHTML={{ __html: line.replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>") }}
        />
      );
    }
    i++;
  }
  return <div className="space-y-0.5">{elements}</div>;
}

export default function DashboardAiCounselor() {
  const { user } = useAuth();
  const BASE = import.meta.env.BASE_URL.replace(/\/$/, "");

  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [activeConvId, setActiveConvId] = useState<number | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [streaming, setStreaming] = useState(false);
  const [loadingConvs, setLoadingConvs] = useState(true);
  const [loadingMsgs, setLoadingMsgs] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const abortRef = useRef<AbortController | null>(null);

  const token = localStorage.getItem("workbridge_token");
  const headers: Record<string, string> = { "Content-Type": "application/json" };
  if (token) headers["Authorization"] = `Bearer ${token}`;

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => { scrollToBottom(); }, [messages]);

  useEffect(() => {
    loadConversations();
  }, []);

  const loadConversations = async () => {
    setLoadingConvs(true);
    try {
      const res = await fetch(`${BASE}/api/ai/conversations`, { headers });
      if (res.ok) {
        const data = await res.json();
        setConversations(data);
        if (data.length > 0 && !activeConvId) {
          selectConversation(data[0].id);
        }
      }
    } catch { /* ignore */ }
    setLoadingConvs(false);
  };

  const selectConversation = async (convId: number) => {
    setActiveConvId(convId);
    setSidebarOpen(false);
    setLoadingMsgs(true);
    setMessages([]);
    try {
      const res = await fetch(`${BASE}/api/ai/conversations/${convId}/messages`, { headers });
      if (res.ok) {
        const data = await res.json();
        setMessages(data);
      }
    } catch { /* ignore */ }
    setLoadingMsgs(false);
    inputRef.current?.focus();
  };

  const newConversation = async () => {
    const title = `Career Chat — ${new Date().toLocaleDateString("en-BD", { day: "numeric", month: "short" })}`;
    try {
      const res = await fetch(`${BASE}/api/ai/conversations`, {
        method: "POST",
        headers,
        body: JSON.stringify({ title }),
      });
      if (res.ok) {
        const conv = await res.json();
        setConversations((prev) => [conv, ...prev]);
        setActiveConvId(conv.id);
        setMessages([]);
        setSidebarOpen(false);
        inputRef.current?.focus();
      }
    } catch { /* ignore */ }
  };

  const deleteConversation = async (e: React.MouseEvent, convId: number) => {
    e.stopPropagation();
    try {
      await fetch(`${BASE}/api/ai/conversations/${convId}`, { method: "DELETE", headers });
      setConversations((prev) => prev.filter((c) => c.id !== convId));
      if (activeConvId === convId) {
        setActiveConvId(null);
        setMessages([]);
      }
    } catch { /* ignore */ }
  };

  const sendMessage = async (text?: string) => {
    const content = (text ?? input).trim();
    if (!content || streaming) return;

    let convId = activeConvId;
    if (!convId) {
      const title = content.slice(0, 50) + (content.length > 50 ? "..." : "");
      try {
        const res = await fetch(`${BASE}/api/ai/conversations`, {
          method: "POST",
          headers,
          body: JSON.stringify({ title }),
        });
        if (res.ok) {
          const conv = await res.json();
          convId = conv.id;
          setActiveConvId(conv.id);
          setConversations((prev) => [conv, ...prev]);
        }
      } catch { return; }
    }

    if (!convId) return;

    setInput("");
    setMessages((prev) => [...prev, { role: "user", content }]);
    setStreaming(true);

    const assistantMsg: Message = { role: "assistant", content: "" };
    setMessages((prev) => [...prev, assistantMsg]);

    abortRef.current = new AbortController();

    try {
      const res = await fetch(`${BASE}/api/ai/conversations/${convId}/messages`, {
        method: "POST",
        headers,
        body: JSON.stringify({ content }),
        signal: abortRef.current.signal,
      });

      if (!res.ok || !res.body) throw new Error("Failed");

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const parts = buffer.split("\n\n");
        buffer = parts.pop() ?? "";
        for (const part of parts) {
          if (!part.startsWith("data: ")) continue;
          try {
            const json = JSON.parse(part.slice(6));
            if (json.content) {
              setMessages((prev) => {
                const updated = [...prev];
                updated[updated.length - 1] = {
                  ...updated[updated.length - 1],
                  content: updated[updated.length - 1].content + json.content,
                };
                return updated;
              });
            }
            if (json.done) break;
          } catch { /* ignore */ }
        }
      }
    } catch (err: unknown) {
      if ((err as Error).name !== "AbortError") {
        setMessages((prev) => {
          const updated = [...prev];
          updated[updated.length - 1] = { ...updated[updated.length - 1], content: "Sorry, I ran into an issue. Please try again." };
          return updated;
        });
      }
    } finally {
      setStreaming(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const Sidebar = () => (
    <div className="flex flex-col h-full">
      <div className="p-4 border-b">
        <Button className="w-full" size="sm" onClick={newConversation} data-testid="btn-new-chat">
          <Plus className="h-4 w-4 mr-2" /> New Conversation
        </Button>
      </div>
      <div className="flex-1 overflow-y-auto p-2">
        {loadingConvs ? (
          <div className="flex justify-center py-8"><Loader2 className="h-5 w-5 animate-spin text-muted-foreground" /></div>
        ) : conversations.length === 0 ? (
          <p className="text-xs text-muted-foreground text-center py-8 px-2">No conversations yet. Start chatting below!</p>
        ) : (
          conversations.map((conv) => (
            <button
              key={conv.id}
              onClick={() => selectConversation(conv.id)}
              className={`w-full text-left flex items-center justify-between gap-2 px-3 py-2.5 rounded-lg mb-1 transition-colors group text-sm ${
                activeConvId === conv.id ? "bg-primary/10 text-primary" : "hover:bg-muted text-foreground/70"
              }`}
            >
              <span className="flex items-center gap-2 min-w-0">
                <MessageSquare className="h-3.5 w-3.5 shrink-0 opacity-60" />
                <span className="truncate">{conv.title}</span>
              </span>
              <button
                onClick={(e) => deleteConversation(e, conv.id)}
                className="shrink-0 opacity-0 group-hover:opacity-60 hover:!opacity-100 hover:text-destructive transition-opacity"
              >
                <Trash2 className="h-3 w-3" />
              </button>
            </button>
          ))
        )}
      </div>
    </div>
  );

  return (
    <div className="flex h-[calc(100vh-4rem)] -m-4 md:-m-8 overflow-hidden">
      {/* Desktop sidebar */}
      <aside className="hidden md:flex flex-col w-64 border-r bg-muted/20 shrink-0">
        <div className="p-4 border-b">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-primary/10 rounded-lg flex items-center justify-center">
              <Sparkles className="h-4 w-4 text-primary" />
            </div>
            <div>
              <p className="text-sm font-semibold">AI Career Counselor</p>
              <p className="text-[10px] text-muted-foreground">Powered by Gemini</p>
            </div>
          </div>
        </div>
        <Sidebar />
      </aside>

      {/* Mobile sidebar overlay */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 flex md:hidden">
          <div className="absolute inset-0 bg-black/40" onClick={() => setSidebarOpen(false)} />
          <div className="relative w-72 bg-background border-r flex flex-col h-full z-10">
            <div className="p-4 border-b flex items-center justify-between">
              <p className="font-semibold text-sm">Conversations</p>
              <button onClick={() => setSidebarOpen(false)} className="text-muted-foreground hover:text-foreground">✕</button>
            </div>
            <Sidebar />
          </div>
        </div>
      )}

      {/* Main chat area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Chat header */}
        <div className="h-14 border-b bg-background/95 backdrop-blur flex items-center justify-between px-4 shrink-0">
          <div className="flex items-center gap-3">
            <button onClick={() => setSidebarOpen(true)} className="md:hidden p-1.5 rounded-md hover:bg-muted">
              <MessageSquare className="h-4 w-4" />
            </button>
            <div>
              <p className="font-semibold text-sm">
                {activeConvId ? (conversations.find((c) => c.id === activeConvId)?.title ?? "Chat") : "New Conversation"}
              </p>
              <p className="text-xs text-muted-foreground hidden sm:block">Bangladesh Career Counselor · Gemini AI</p>
            </div>
          </div>
          <Badge variant="secondary" className="text-xs hidden sm:flex gap-1">
            <Sparkles className="h-3 w-3" /> AI
          </Badge>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto px-4 py-6 space-y-6">
          {!activeConvId && messages.length === 0 && (
            <div className="max-w-2xl mx-auto">
              <div className="text-center mb-8">
                <div className="w-16 h-16 bg-primary/10 rounded-2xl flex items-center justify-center mx-auto mb-4">
                  <Sparkles className="h-8 w-8 text-primary" />
                </div>
                <h2 className="text-xl font-bold mb-2">Welcome, {user?.name?.split(" ")[0] ?? "there"}!</h2>
                <p className="text-muted-foreground text-sm max-w-md mx-auto">
                  I'm your AI career counselor, trained on the Bangladesh job market. Ask me anything — from CV writing to navigating the BCS exam.
                </p>
              </div>
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">Suggested questions</p>
              <div className="grid gap-2 sm:grid-cols-2">
                {STARTERS.map((s) => (
                  <button
                    key={s}
                    onClick={() => sendMessage(s)}
                    className="text-left px-4 py-3 rounded-xl border border-border hover:border-primary/50 hover:bg-primary/5 transition-colors text-sm text-foreground/80 hover:text-foreground"
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
          )}

          {loadingMsgs && (
            <div className="flex justify-center py-8">
              <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
            </div>
          )}

          {messages.map((msg, idx) => (
            <div key={idx} className={`flex gap-3 max-w-3xl ${msg.role === "user" ? "ml-auto flex-row-reverse" : "mr-auto"}`}>
              {msg.role === "assistant" && (
                <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center shrink-0 mt-0.5">
                  <Sparkles className="h-4 w-4 text-primary" />
                </div>
              )}
              <div className={`rounded-2xl px-4 py-3 max-w-[85%] sm:max-w-[75%] ${
                msg.role === "user"
                  ? "bg-primary text-primary-foreground rounded-tr-sm"
                  : "bg-muted/60 border border-border/50 rounded-tl-sm"
              }`}>
                {msg.role === "user" ? (
                  <p className="text-sm leading-relaxed">{msg.content}</p>
                ) : msg.content ? (
                  <MarkdownText text={msg.content} />
                ) : (
                  <div className="flex items-center gap-1.5 py-0.5">
                    <span className="w-2 h-2 bg-muted-foreground/40 rounded-full animate-bounce" style={{ animationDelay: "0ms" }} />
                    <span className="w-2 h-2 bg-muted-foreground/40 rounded-full animate-bounce" style={{ animationDelay: "150ms" }} />
                    <span className="w-2 h-2 bg-muted-foreground/40 rounded-full animate-bounce" style={{ animationDelay: "300ms" }} />
                  </div>
                )}
              </div>
            </div>
          ))}
          <div ref={messagesEndRef} />
        </div>

        {/* Input area */}
        <div className="border-t bg-background/95 backdrop-blur px-4 py-3 shrink-0">
          <div className="max-w-3xl mx-auto">
            <div className="flex gap-2 items-end bg-muted/40 border border-border rounded-2xl px-4 py-2.5 focus-within:border-primary/40 focus-within:bg-background transition-colors">
              <Textarea
                ref={inputRef}
                data-testid="textarea-message"
                placeholder="Ask about career advice, CV tips, job search strategies..."
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                rows={1}
                disabled={streaming}
                className="flex-1 border-0 bg-transparent resize-none p-0 text-sm focus-visible:ring-0 focus-visible:ring-offset-0 min-h-[24px] max-h-32"
                style={{ scrollbarWidth: "none" }}
              />
              <Button
                size="icon"
                className="h-8 w-8 shrink-0 rounded-xl"
                disabled={!input.trim() || streaming}
                onClick={() => sendMessage()}
                data-testid="btn-send"
              >
                {streaming ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
              </Button>
            </div>
            <p className="text-[10px] text-muted-foreground text-center mt-2">
              Press Enter to send · Shift+Enter for new line · Powered by Google Gemini
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
