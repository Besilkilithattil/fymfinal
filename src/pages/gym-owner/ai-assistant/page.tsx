import { useState, useRef, useEffect } from "react";
import GymOwnerLayout from "@/components/feature/GymOwnerLayout";
import { aiInsights, aiSuggestions, aiChatHistory, aiPrompts } from "@/mocks/aiRetentionMarketing";

interface ChatMessage {
  id: number;
  sender: "user" | "ai";
  message: string;
  insight?: string;
  action?: string;
  recommendedMessage?: string;
  campaign?: string;
}

export default function AIBusinessAssistant() {
  const [chat, setChat] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [typing, setTyping] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [chat, typing]);

  useEffect(() => {
    const initial = aiChatHistory.map((h) => ({
      id: h.id,
      sender: h.sender as "user" | "ai",
      message: h.message,
      insight: h.insight,
      action: h.action,
      recommendedMessage: h.recommendedMessage,
      campaign: h.campaign,
    }));
    setChat(initial);
  }, []);

  const handleSend = (message: string) => {
    if (!message.trim()) return;
    const newUserMsg: ChatMessage = {
      id: Date.now(),
      sender: "user",
      message,
    };
    setChat((prev) => [...prev, newUserMsg]);
    setInput("");
    setTyping(true);

    setTimeout(() => {
      const mockResponses = [
        {
          id: Date.now() + 1,
          sender: "ai" as const,
          message: "Based on your data, here is what I found:",
          insight: "Your morning attendance has dropped 12% in the last 2 weeks. Tuesday and Thursday are your weakest days.",
          action: "1. Launch a \"Morning Warrior\" challenge with a free smoothie for early check-ins\n2. Add a 6:30 AM HIIT class on Tue/Thu\n3. Send a push notification to night gym members about morning benefits",
          recommendedMessage: "Hey [Name], early bird gets the gains! Join our Morning Warrior challenge and get a FREE protein smoothie for every 6 AM check-in. Your trainer [Trainer] says morning workouts burn 20% more calories.",
          campaign: "Morning Warrior Challenge",
        },
        {
          id: Date.now() + 1,
          sender: "ai" as const,
          message: "Based on your data, here is what I found:",
          insight: "Trainer Lisa has 35% higher lead conversion than the gym average. She also has the highest retention rate for assigned members.",
          action: "1. Assign all new leads to Lisa for the next 2 weeks\n2. Have Lisa train other trainers on her onboarding approach\n3. Create a \"Lisa's Training Program\" package for premium upsells",
          recommendedMessage: "Hi [Name], we have matched you with our top-rated trainer Lisa. She has helped 150+ members reach their goals. Your first session is complimentary. Ready to start?",
          campaign: "Top Trainer Spotlight",
        },
        {
          id: Date.now() + 1,
          sender: "ai" as const,
          message: "Based on your data, here is what I found:",
          insight: "Your peak hours are 6-8 PM Mon-Fri. The gym is at 95% capacity during this time. Morning slots are only at 35%.",
          action: "1. Offer a \"Early Bird\" discount for 6-9 AM memberships\n2. Schedule PT sessions during off-peak hours at a discount\n3. Promote the less crowded morning hours to new members",
          recommendedMessage: "Want the gym to yourself? Our 6-9 AM slots are the most peaceful time to train. Join with our Early Bird plan and save 15%. No crowds, no waiting for equipment.",
          campaign: "Early Bird Promotion",
        },
      ];
      const response = mockResponses[Math.floor(Math.random() * mockResponses.length)];
      setChat((prev) => [...prev, response]);
      setTyping(false);
    }, 1500);
  };

  return (
    <GymOwnerLayout
      title="AI Business Assistant"
      subtitle="Smart insights and actionable recommendations for your gym"
    >
      {/* Insight Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {aiInsights.map((insight) => (
          <div
            key={insight.id}
            className="bg-syngh-card border border-syngh-border rounded-lg p-4 hover:border-syngh-gold/30 transition-colors"
          >
            <div className="flex items-center justify-between mb-3">
              <div className="w-10 h-10 flex items-center justify-center rounded-lg bg-syngh-gold/10 border border-syngh-gold/20">
                <i className={`${insight.icon} text-syngh-gold text-lg`} />
              </div>
              <span
                className={`text-xs font-medium px-2 py-1 rounded-full ${
                  insight.trend === "up"
                    ? "bg-syngh-success/10 text-syngh-success"
                    : "bg-syngh-danger/10 text-syngh-danger"
                }`}
              >
                {insight.change}
              </span>
            </div>
            <p className="text-2xl font-bold text-white mb-1">{insight.value}</p>
            <p className="text-sm text-white font-medium">{insight.title}</p>
            <p className="text-xs text-syngh-textMuted mt-1">{insight.description}</p>
          </div>
        ))}
      </div>

      {/* AI Suggestions */}
      <div className="bg-syngh-card border border-syngh-border rounded-lg p-5 mb-6">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 flex items-center justify-center rounded-lg bg-syngh-gold/10 border border-syngh-gold/20">
            <i className="ri-sparkling-line text-syngh-gold text-lg" />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-white">AI Insights</h3>
            <p className="text-xs text-syngh-textMuted">Personalized suggestions based on your gym data</p>
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {aiSuggestions.map((s) => (
            <div
              key={s.id}
              className="flex items-start gap-3 p-3 rounded-lg bg-syngh-bg border border-syngh-border hover:border-syngh-gold/20 transition-colors"
            >
              <div className="w-2 h-2 rounded-full mt-2 flex-shrink-0 bg-syngh-gold" />
              <div>
                <p className="text-sm text-syngh-text">{s.message}</p>
                <span
                  className={`inline-block mt-2 text-[10px] uppercase tracking-wider font-medium px-2 py-0.5 rounded-full ${
                    s.priority === "high"
                      ? "bg-syngh-danger/10 text-syngh-danger"
                      : "bg-syngh-warning/10 text-syngh-warning"
                  }`}
                >
                  {s.priority} Priority
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* AI Chat */}
      <div className="bg-syngh-card border border-syngh-border rounded-lg flex flex-col" style={{ height: "520px" }}>
        <div className="flex items-center gap-3 px-5 py-4 border-b border-syngh-border">
          <div className="w-10 h-10 flex items-center justify-center rounded-lg bg-syngh-gold/10 border border-syngh-gold/20">
            <i className="ri-robot-2-line text-syngh-gold text-lg" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-white">SYNGH AI Assistant</h3>
            <p className="text-xs text-syngh-textMuted">Ask anything about your business</p>
          </div>
          <div className="ml-auto flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-syngh-success" />
            <span className="text-xs text-syngh-success">Online</span>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {chat.map((msg) => (
            <div key={msg.id} className={`flex ${msg.sender === "user" ? "justify-end" : "justify-start"}`}>
              <div className={`max-w-[80%] ${msg.sender === "user" ? "order-2" : "order-1"}`}>
                {msg.sender === "ai" && (
                  <div className="flex items-center gap-2 mb-1.5">
                    <div className="w-6 h-6 flex items-center justify-center rounded-full bg-syngh-gold/10 border border-syngh-gold/20">
                      <i className="ri-robot-2-line text-syngh-gold text-xs" />
                    </div>
                    <span className="text-xs text-syngh-gold font-medium">AI Assistant</span>
                  </div>
                )}
                <div
                  className={`rounded-lg p-3 ${
                    msg.sender === "user"
                      ? "bg-syngh-gold/10 border border-syngh-gold/20 text-white"
                      : "bg-syngh-bg border border-syngh-border"
                  }`}
                >
                  <p className="text-sm text-syngh-text">{msg.message}</p>
                  {msg.insight && (
                    <div className="mt-3 p-3 rounded-md bg-syngh-card border border-syngh-border">
                      <p className="text-xs font-semibold text-syngh-gold mb-1">Insight</p>
                      <p className="text-sm text-syngh-text">{msg.insight}</p>
                    </div>
                  )}
                  {msg.action && (
                    <div className="mt-2 p-3 rounded-md bg-syngh-card border border-syngh-border">
                      <p className="text-xs font-semibold text-syngh-gold mb-1">Suggested Action</p>
                      <p className="text-sm text-syngh-text whitespace-pre-line">{msg.action}</p>
                    </div>
                  )}
                  {msg.recommendedMessage && (
                    <div className="mt-2 p-3 rounded-md bg-syngh-card border border-syngh-border">
                      <p className="text-xs font-semibold text-syngh-gold mb-1">Recommended Message</p>
                      <p className="text-sm text-syngh-text italic">{msg.recommendedMessage}</p>
                    </div>
                  )}
                  {msg.campaign && (
                    <div className="mt-3">
                      <button className="px-4 py-2 rounded-md bg-syngh-gold text-syngh-bg text-sm font-medium hover:bg-syngh-goldLight transition-colors whitespace-nowrap">
                        <i className="ri-send-plane-line mr-2" />
                        Create {msg.campaign} Campaign
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
          {typing && (
            <div className="flex items-start gap-2">
              <div className="w-6 h-6 flex items-center justify-center rounded-full bg-syngh-gold/10 border border-syngh-gold/20">
                <i className="ri-robot-2-line text-syngh-gold text-xs" />
              </div>
              <div className="bg-syngh-bg border border-syngh-border rounded-lg px-3 py-2">
                <div className="flex gap-1">
                  <span className="w-2 h-2 rounded-full bg-syngh-gold animate-bounce" style={{ animationDelay: "0ms" }} />
                  <span className="w-2 h-2 rounded-full bg-syngh-gold animate-bounce" style={{ animationDelay: "150ms" }} />
                  <span className="w-2 h-2 rounded-full bg-syngh-gold animate-bounce" style={{ animationDelay: "300ms" }} />
                </div>
              </div>
            </div>
          )}
          <div ref={chatEndRef} />
        </div>

        {/* Quick Prompts */}
        <div className="px-5 py-3 border-t border-syngh-border">
          <div className="flex gap-2 overflow-x-auto pb-2">
            {aiPrompts.map((prompt, i) => (
              <button
                key={i}
                onClick={() => handleSend(prompt)}
                className="px-3 py-1.5 rounded-full bg-syngh-bg border border-syngh-border text-xs text-syngh-textMuted hover:text-syngh-gold hover:border-syngh-gold/30 transition-colors whitespace-nowrap"
              >
                {prompt}
              </button>
            ))}
          </div>
        </div>

        {/* Input */}
        <div className="px-5 py-4 border-t border-syngh-border">
          <div className="flex gap-2">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSend(input)}
              placeholder="Ask the AI about your business..."
              className="flex-1 syngh-input-3d text-sm placeholder-syngh-textDark"
            />
            <button
              onClick={() => handleSend(input)}
              className="w-10 h-10 flex items-center justify-center rounded-lg bg-syngh-gold text-syngh-bg hover:bg-syngh-goldLight transition-colors"
            >
              <i className="ri-send-plane-fill text-lg" />
            </button>
          </div>
        </div>
      </div>
    </GymOwnerLayout>
  );
}