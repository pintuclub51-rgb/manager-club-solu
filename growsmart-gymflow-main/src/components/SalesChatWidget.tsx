import { useState, useRef, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { MessageCircle, X, Send, Loader2, CheckCircle } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";

type Msg = { role: "bot" | "user"; content: string };

type Step = "greet" | "country" | "members" | "plan" | "name" | "email" | "submit" | "done";

const PLANS: Record<string, { name: string; price: string }[]> = {
  india: [
    { name: "Basic", price: "₹999/mo" },
    { name: "Pro", price: "₹1,999/mo" },
    { name: "Elite", price: "₹2,999/mo" },
  ],
  outside: [
    { name: "Basic", price: "$19/mo" },
    { name: "Pro", price: "$39/mo" },
    { name: "Elite", price: "$59/mo" },
  ],
};

function suggestPlan(count: number): number {
  if (count <= 100) return 0; // Basic
  if (count <= 500) return 1; // Pro
  return 2; // Elite / Custom
}

const STORAGE_KEY = "solugrow_sales_chat";

function loadState(): { step: Step; messages: Msg[]; data: Record<string, string> } | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch {}
  return null;
}

const SalesChatWidget = () => {
  const saved = loadState();
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState<Step>(saved?.step || "greet");
  const [messages, setMessages] = useState<Msg[]>(
    saved?.messages || [{ role: "bot", content: "Hi 👋 I'm SoluGrow Sales Assistant! Let me help you find the perfect plan for your gym.\n\nWhich country are you from?" }]
  );
  const [leadData, setLeadData] = useState<Record<string, string>>(saved?.data || {});
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [showOptions, setShowOptions] = useState<string[]>(
    saved?.step === "greet" || !saved ? ["India", "Outside India"] : []
  );
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages]);

  // Persist state
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ step, messages, data: leadData }));
  }, [step, messages, leadData]);

  const addBot = useCallback((content: string) => {
    setMessages((prev) => [...prev, { role: "bot", content }]);
  }, []);

  const addUser = useCallback((content: string) => {
    setMessages((prev) => [...prev, { role: "user", content }]);
  }, []);

  const handleOption = (option: string) => {
    addUser(option);
    setShowOptions([]);

    if (step === "greet") {
      const country = option.toLowerCase().includes("india") && !option.toLowerCase().includes("outside") ? "india" : "outside";
      setLeadData((d) => ({ ...d, country }));
      setStep("members");
      setTimeout(() => addBot("How many active gym members do you have?"), 400);
    }
  };

  const handleSubmitInput = async () => {
    const text = input.trim();
    if (!text || loading) return;
    setInput("");
    addUser(text);

    if (step === "members") {
      const count = parseInt(text.replace(/[^0-9]/g, ""), 10);
      if (isNaN(count) || count < 1) {
        setTimeout(() => addBot("Please enter a valid number of members (e.g. 50, 200)."), 300);
        return;
      }
      const country = leadData.country || "india";
      const planIdx = suggestPlan(count);
      const plans = PLANS[country];
      const isCustom = count > 500;

      setLeadData((d) => ({
        ...d,
        memberCount: String(count),
        suggestedPlan: isCustom ? "Custom Plan" : plans[planIdx].name,
      }));
      setStep("name");

      const planMsg = isCustom
        ? `With **${count}+ members**, you'd benefit from our **Custom Plan** with tailored features & pricing.`
        : `Based on **${count} members**, I recommend our **${plans[planIdx].name}** plan at **${plans[planIdx].price}**.`;

      setTimeout(() => {
        addBot(planMsg + "\n\nTo get started, what's your name?");
      }, 400);
    } else if (step === "name") {
      if (text.length < 2) {
        setTimeout(() => addBot("Please enter your full name."), 300);
        return;
      }
      setLeadData((d) => ({ ...d, name: text }));
      setStep("email");
      setTimeout(() => addBot("Great! And your email address?"), 400);
    } else if (step === "email") {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(text)) {
        setTimeout(() => addBot("That doesn't look like a valid email. Please try again."), 300);
        return;
      }
      setLeadData((d) => ({ ...d, email: text }));
      setStep("submit");
      setLoading(true);

      const name = leadData.name || "";
      const country = leadData.country || "";
      const memberCount = leadData.memberCount || "";
      const suggestedPlan = leadData.suggestedPlan || "";

      try {
        const { error } = await supabase.from("leads").insert({
          name,
          email: text,
          phone: null,
          gym_name: null,
          message: `Country: ${country}, Members: ${memberCount}, Suggested: ${suggestedPlan}`,
          source: "sales_chat",
        });

        if (error) throw error;

        setStep("done");
        setTimeout(() => {
          addBot("✅ **Thank you!** Your details have been submitted successfully. Our team will reach out to you shortly at **" + text + "**.\n\nFeel free to explore SoluGrow!");
        }, 400);
      } catch {
        setTimeout(() => addBot("Something went wrong. Please try again."), 300);
        setStep("email");
      } finally {
        setLoading(false);
      }
    }
  };

  const resetChat = () => {
    localStorage.removeItem(STORAGE_KEY);
    setStep("greet");
    setMessages([{ role: "bot", content: "Hi 👋 I'm SoluGrow Sales Assistant! Let me help you find the perfect plan for your gym.\n\nWhich country are you from?" }]);
    setLeadData({});
    setShowOptions(["India", "Outside India"]);
    setInput("");
  };

  const showInput = ["members", "name", "email"].includes(step);
  const placeholder =
    step === "members" ? "e.g. 150" :
    step === "name" ? "Your full name" :
    step === "email" ? "your@email.com" : "";

  return (
    <>
      <button
        onClick={() => setOpen(!open)}
        className="fixed bottom-6 right-6 z-50 flex h-14 w-14 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-lg shadow-primary/30 hover:shadow-primary/50 transition-all"
        aria-label="Toggle sales chat"
      >
        {open ? <X size={22} /> : <MessageCircle size={22} />}
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            transition={{ duration: 0.2 }}
            className="fixed bottom-24 right-6 z-50 flex h-[480px] w-[360px] max-w-[calc(100vw-3rem)] flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-2xl"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-border px-5 py-4">
              <div className="flex items-center gap-3">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <MessageCircle size={16} />
                </div>
                <div>
                  <p className="text-sm font-semibold">SoluGrow Sales</p>
                  <p className="text-xs text-muted-foreground">Find your plan</p>
                </div>
              </div>
              {step === "done" && (
                <button onClick={resetChat} className="text-xs text-primary hover:underline">
                  Start over
                </button>
              )}
            </div>

            {/* Messages */}
            <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-3">
              {messages.map((m, i) => (
                <div key={i} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
                  <div
                    className={`max-w-[85%] rounded-xl px-4 py-2.5 text-sm whitespace-pre-line ${
                      m.role === "user"
                        ? "bg-primary text-primary-foreground"
                        : "bg-secondary text-secondary-foreground"
                    }`}
                  >
                    {m.content.split(/(\*\*.*?\*\*)/).map((part, j) =>
                      part.startsWith("**") && part.endsWith("**") ? (
                        <strong key={j}>{part.slice(2, -2)}</strong>
                      ) : (
                        <span key={j}>{part}</span>
                      )
                    )}
                  </div>
                </div>
              ))}
              {loading && (
                <div className="flex justify-start">
                  <div className="rounded-xl bg-secondary px-4 py-2.5">
                    <Loader2 size={16} className="animate-spin text-muted-foreground" />
                  </div>
                </div>
              )}
            </div>

            {/* Quick options */}
            {showOptions.length > 0 && (
              <div className="flex gap-2 border-t border-border px-4 py-3">
                {showOptions.map((opt) => (
                  <button
                    key={opt}
                    onClick={() => handleOption(opt)}
                    className="flex-1 rounded-lg border border-primary/30 bg-primary/10 px-3 py-2 text-sm font-medium text-primary hover:bg-primary/20 transition-colors"
                  >
                    {opt}
                  </button>
                ))}
              </div>
            )}

            {/* Text input */}
            {showInput && (
              <div className="border-t border-border p-3">
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    handleSubmitInput();
                  }}
                  className="flex gap-2"
                >
                  <input
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    placeholder={placeholder}
                    className="flex-1 rounded-lg border border-border bg-secondary/50 px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary"
                  />
                  <button
                    type="submit"
                    disabled={loading || !input.trim()}
                    className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary text-primary-foreground disabled:opacity-50 transition-opacity"
                  >
                    <Send size={16} />
                  </button>
                </form>
              </div>
            )}

            {/* Done state */}
            {step === "done" && (
              <div className="flex items-center justify-center gap-2 border-t border-border px-4 py-3 text-sm text-primary">
                <CheckCircle size={16} /> Lead submitted successfully
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default SalesChatWidget;
