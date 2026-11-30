import { useEffect, useRef, useState } from "react";
import { useConsult } from "./ConsultModal";
import { t as T } from "../i18n";
import Button from "./Button";
import MarkdownRenderer from "./MarkdownRenderer";

/* RSV Assistant — Official AI-Powered Chatbot for RSV Infotech
   - Floating circular toggle at bottom-right
   - Responsive chat window matching brand design
   - Uses RAG with approved RSV Infotech website knowledge base
   - Integrated with ConsultModal for seamless "Get Free IT Consultation" action
   - Multi-turn conversation persistence in sessionStorage */

const CONVERSATION_STARTERS = [
  "What IT services does RSV Infotech offer?",
  "Tell me about your cloud solutions.",
  "Do you provide IT security services?",
  "Do you offer custom software development?",
  "How can I request a consultation?",
];

const WELCOME_MESSAGE = {
  id: "welcome",
  sender: "assistant",
  text: "Hello! 👋 I'm here to answer questions about RSV Infotech's IT services. What would you like to know?",
  timestamp: Date.now(),
};

export default function RsvAssistant() {
  const consult = useConsult();
  const [isOpen, setIsOpen] = useState(false);
  const [hasInteracted, setHasInteracted] = useState(false);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [conversationId, setConversationId] = useState(() => {
    try {
      return (
        sessionStorage.getItem("rsv_assistant_conv_id") ||
        `rsv_chat_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`
      );
    } catch {
      return `rsv_chat_${Date.now()}`;
    }
  });

  const [messages, setMessages] = useState(() => {
    try {
      const saved = sessionStorage.getItem("rsv_assistant_history");
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {}
    return [WELCOME_MESSAGE];
  });

  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  // Save conversation state to sessionStorage
  useEffect(() => {
    try {
      sessionStorage.setItem("rsv_assistant_history", JSON.stringify(messages));
      sessionStorage.setItem("rsv_assistant_conv_id", conversationId);
    } catch {}
  }, [messages, conversationId]);

  // Scroll to bottom on new message or loading
  useEffect(() => {
    if (isOpen && (messages.length > 1 || isLoading)) {
      messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, isLoading, isOpen]);

  // Focus input when opened and listen for Escape key
  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 150);

      const handleGlobalKeyDown = (e) => {
        if (e.key === "Escape") {
          setIsOpen(false);
        }
      };
      window.addEventListener("keydown", handleGlobalKeyDown);
      return () => window.removeEventListener("keydown", handleGlobalKeyDown);
    }
  }, [isOpen]);

  const toggleChat = () => {
    setIsOpen((prev) => !prev);
    setHasInteracted(true);
  };

  // Draggable floating AI button logic
  const [btnPos, setBtnPos] = useState(null);
  const dragRef = useRef({ isDragging: false, startX: 0, startY: 0, originX: 0, originY: 0, hasMoved: false });
  const triggerRef = useRef(null);

  const handlePointerDown = (e) => {
    if (e.button !== 0 && e.pointerType === "mouse") return;
    const rect = triggerRef.current?.getBoundingClientRect();
    if (!rect) return;

    dragRef.current = {
      isDragging: true,
      startX: e.clientX,
      startY: e.clientY,
      originX: rect.left,
      originY: rect.top,
      hasMoved: false,
    };

    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {}
  };

  const handlePointerMove = (e) => {
    if (!dragRef.current.isDragging) return;
    const dx = e.clientX - dragRef.current.startX;
    const dy = e.clientY - dragRef.current.startY;

    if (!dragRef.current.hasMoved && Math.hypot(dx, dy) > 4) {
      dragRef.current.hasMoved = true;
    }

    if (dragRef.current.hasMoved) {
      const btnSize = 56;
      const margin = 12;
      const maxX = window.innerWidth - btnSize - margin;
      const maxY = window.innerHeight - btnSize - margin;
      const nextX = Math.max(margin, Math.min(maxX, dragRef.current.originX + dx));
      const nextY = Math.max(margin, Math.min(maxY, dragRef.current.originY + dy));
      setBtnPos({ x: nextX, y: nextY });
    }
  };

  const handlePointerUp = (e) => {
    if (!dragRef.current.isDragging) return;
    dragRef.current.isDragging = false;
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {}

    if (!dragRef.current.hasMoved) {
      toggleChat();
    }
  };

  const clearChat = () => {
    const newConvId = `rsv_chat_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
    setConversationId(newConvId);
    setMessages([WELCOME_MESSAGE]);
  };

  const handleSend = async (textToSend) => {
    const msg = (textToSend || input).trim();
    if (!msg || isLoading) return;

    setInput("");
    const userMsg = {
      id: `usr_${Date.now()}`,
      sender: "user",
      text: msg,
      timestamp: Date.now(),
    };

    setMessages((prev) => [...prev, userMsg]);
    setIsLoading(true);

    const abortController = new AbortController();
    const timeoutId = setTimeout(() => abortController.abort(), 75000);

    try {
      const res = await fetch("/api/assistant/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: msg,
          conversationId,
        }),
        signal: abortController.signal,
      });

      clearTimeout(timeoutId);

      const data = await res.json().catch(() => ({}));

      if (!res.ok || !data.success) {
        throw new Error(
          data.error ||
            "I'm sorry, RSV Assistant is temporarily unavailable. Please try again later or contact RSV Infotech directly."
        );
      }

      const assistantMsg = {
        id: `ast_${Date.now()}`,
        sender: "assistant",
        text: data.reply,
        suggestConsultation: Boolean(data.suggestConsultation),
        scope: data.scope,
        sources: Array.isArray(data.sources) ? data.sources : [],
        timestamp: Date.now(),
      };

      setMessages((prev) => [...prev, assistantMsg]);
    } catch (err) {
      clearTimeout(timeoutId);
      const isTimeout = err.name === "AbortError";
      const errorMsg = {
        id: `err_${Date.now()}`,
        sender: "assistant",
        text: isTimeout
          ? "RSV Assistant took longer than expected to respond. Please try again or contact RSV Infotech directly."
          : err.message ||
            "I'm sorry, RSV Assistant is temporarily unavailable. Please try again later or contact RSV Infotech directly.",
        isError: true,
        timestamp: Date.now(),
      };
      setMessages((prev) => [...prev, errorMsg]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleOpenConsultation = () => {
    if (typeof consult === "function") {
      consult();
    }
  };

  return (
    <>
      {/* Floating Chat Trigger Button */}
      <div
        ref={triggerRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        style={
          btnPos
            ? { left: `${btnPos.x}px`, top: `${btnPos.y}px`, right: "auto", bottom: "auto" }
            : undefined
        }
        className={`fixed z-[140] select-none touch-none ${
          btnPos ? "" : "bottom-[68px] sm:bottom-[76px] md:bottom-[88px] right-4 sm:right-6 md:right-8"
        }`}
      >
        <button
          type="button"
          aria-label={isOpen ? "Close RSV Assistant" : "Open RSV Assistant"}
          aria-expanded={isOpen}
          className="group relative flex h-11 w-11 sm:h-[50px] sm:w-[50px] md:h-14 md:w-14 cursor-grab active:cursor-grabbing items-center justify-center rounded-full bg-[#0c2648] text-white shadow-[0_8px_30px_rgba(12,38,72,0.35)] transition-transform duration-200 ease-brand hover:scale-105 hover:bg-[#102a4e] focus:outline-none focus-visible:ring-4 focus-visible:ring-accent/30"
        >
          {/* Subtle pulse ring indicator on initial load */}
          {!hasInteracted && !isOpen && (
            <span className="absolute -inset-1 animate-ping rounded-full bg-[#fe9400]/40 duration-1000" />
          )}

          {isOpen ? (
            // Close X Icon
            <svg
              viewBox="0 0 24 24"
              className="h-[19px] w-[19px] sm:h-[21.5px] sm:w-[21.5px] md:h-6 md:w-6 fill-none stroke-current [stroke-linecap:round] [stroke-linejoin:round] [stroke-width:2.2] transition-transform duration-200"
            >
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          ) : (
            // Chat Bubble Icon
            <svg
              viewBox="0 0 24 24"
              className="h-[19px] w-[19px] sm:h-[21.5px] sm:w-[21.5px] md:h-6 md:w-6 fill-none stroke-current [stroke-linecap:round] [stroke-linejoin:round] [stroke-width:2] transition-transform duration-200 group-hover:scale-110"
            >
              <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
            </svg>
          )}

          {/* Online Orange Dot */}
          <span className="absolute bottom-0 right-0 h-2.5 w-2.5 sm:h-3 sm:w-3 md:h-3.5 md:w-3.5 rounded-full border-2 border-white bg-[#fe9400] shadow-[0_0_8px_rgba(254,148,0,0.8)]" />
        </button>
      </div>

      {/* Chatbot Window */}
      {isOpen && (
        <div
          role="dialog"
          aria-labelledby="assistant-title"
          style={
            btnPos
              ? {
                  left:
                    btnPos.x > (typeof window !== "undefined" ? window.innerWidth / 2 : 500)
                      ? "auto"
                      : `${Math.max(12, btnPos.x)}px`,
                  right:
                    btnPos.x > (typeof window !== "undefined" ? window.innerWidth / 2 : 500)
                      ? `${Math.max(12, window.innerWidth - (btnPos.x + 56))}px`
                      : "auto",
                  bottom:
                    btnPos.y < (typeof window !== "undefined" ? window.innerHeight / 2 : 500)
                      ? "auto"
                      : `${Math.max(12, window.innerHeight - btnPos.y + 12)}px`,
                  top:
                    btnPos.y < (typeof window !== "undefined" ? window.innerHeight / 2 : 500)
                      ? `${Math.max(12, btnPos.y + 68)}px`
                      : "auto",
                }
              : undefined
          }
          className={`fixed z-[145] flex h-[min(545px,calc(100dvh-150px))] w-[calc(100vw-32px)] max-w-[400px] flex-col overflow-hidden rounded-[28px] bg-white shadow-[0_20px_60px_-15px_rgba(5,27,52,0.4),0_0_0_1px_rgba(5,27,52,0.08)] transition-all duration-300 ease-brand ${
            btnPos ? "" : "bottom-[148px] right-4 sm:bottom-[152px] sm:right-8"
          }`}
        >
          {/* Header */}
          <div className="relative flex-none bg-[#051b34] text-white">
            <div className="flex items-center justify-between px-4 pt-4 pb-7">
              <div className="flex items-center gap-2.5">
                {/* Large Circular White AI Avatar badge */}
                <div className="flex h-12 w-12 flex-none items-center justify-center rounded-full bg-white text-[20px] font-semibold text-[#051b34] shadow-sm">
                  AI
                </div>

                {/* Vertical Divider Line */}
                <div className="h-7 w-[1.5px] bg-white/30 mx-0.5 flex-none" />

                <div>
                  <h3
                    id="assistant-title"
                    className="text-[18px] font-medium tracking-tight text-white leading-tight"
                  >
                    RSV Assistant
                  </h3>
                  <p className="text-[11.5px] font-normal text-white/85 leading-tight mt-0.5">
                    {T("Your AI Guide for RSV Infotech's IT Services")}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">


                {/* Reset/Clear Chat */}
                <button
                  type="button"
                  onClick={clearChat}
                  title="Restart Conversation"
                  className="grid h-8 w-8 place-items-center rounded-full bg-white/10 hover:bg-white/20 text-white transition"
                >
                  <svg
                    viewBox="0 0 24 24"
                    className="h-4 w-4 fill-none stroke-current [stroke-linecap:round] [stroke-linejoin:round] [stroke-width:2.2]"
                  >
                    <path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8" />
                    <path d="M21 3v5h-5" />
                    <path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16" />
                    <path d="M8 16H3v5" />
                  </svg>
                </button>

                {/* Close Button */}
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  title="Close Assistant"
                  className="grid h-8 w-8 place-items-center rounded-full bg-white/10 hover:bg-white/20 text-white transition"
                >
                  <svg
                    viewBox="0 0 24 24"
                    className="h-5 w-5 fill-none stroke-current [stroke-linecap:round] [stroke-linejoin:round] [stroke-width:2.2]"
                  >
                    <line x1="18" y1="6" x2="6" y2="18" />
                    <line x1="6" y1="6" x2="18" y2="18" />
                  </svg>
                </button>
              </div>
            </div>

            {/* Bottom Curved Wave Ribbon */}
            <svg
              viewBox="0 0 400 24"
              fill="none"
              preserveAspectRatio="none"
              className="absolute -bottom-[1px] left-0 w-full h-5 pointer-events-none"
            >
              <path
                d="M 0,24 L 0,16 C 110,21 260,11 400,4 L 400,24 Z"
                fill="#ffffff"
              />
              <path
                d="M 0,16 C 110,21 260,11 400,4"
                stroke="#fe9400"
                strokeWidth="3.5"
                fill="none"
              />
            </svg>
          </div>

          {/* Messages Thread */}
          <div
            aria-live="polite"
            className="custom-scrollbar flex-1 space-y-4 overflow-y-auto overscroll-contain bg-white p-4 text-[14px]"
          >
            {messages.map((m) => {
              const isUser = m.sender === "user";
              return (
                <div
                  key={m.id}
                  className={`flex items-start gap-2.5 ${isUser ? "justify-end" : "justify-start"}`}
                >
                  {!isUser && (
                    <div className="mt-0.5 flex h-8 w-8 flex-none items-center justify-center rounded-full bg-white border border-[#cbe0f8] text-[12px] font-semibold text-[#051b34] shadow-xs">
                      AI
                    </div>
                  )}

                  <div
                    className={`relative max-w-[85%] rounded-[18px] px-4 py-3 text-[14px] leading-relaxed shadow-xs ${
                      isUser
                        ? "rounded-tr-sm bg-[#1b58a8] text-white"
                        : m.isError
                          ? "rounded-tl-sm border border-[#fecdca] bg-[#fef3f2] text-[#b42318]"
                          : "rounded-tl-sm bg-[#eef5fc] text-[#0f172a]"
                    }`}
                  >
                    {isUser || m.isError ? (
                      <p className="whitespace-pre-line">{m.text}</p>
                    ) : (
                      <MarkdownRenderer content={m.text} />
                    )}

                    {/* Source Attribution (for verified knowledge answers) */}
                    {!isUser && m.sources && m.sources.length > 0 && (
                      <div className="mt-2.5 border-t border-[#e2e8f0]/70 pt-2 text-[11.5px] text-[#64748b]">
                        <span className="font-semibold text-[#475569]">Sources:</span>{" "}
                        {m.sources.map((s, idx) => (
                          <span key={s.url + idx}>
                            {idx > 0 && " • "}
                            <a
                              href={s.url}
                              className="text-[#1b58a8] underline hover:text-[#0c2648] transition"
                            >
                              {s.title}
                            </a>
                          </span>
                        ))}
                      </div>
                    )}

                    {/* Integrated Consultation Action Card */}
                    {m.suggestConsultation && (
                      <div className="mt-3.5 border-t border-[#e2e8f0] pt-2.5">
                        <Button
                          href="#consultation"
                          onClick={(e) => {
                            e.preventDefault();
                            handleOpenConsultation();
                          }}
                          size="nav"
                          className="shadow-sm"
                        >
                          <span>{T("Get Free IT Consultation")}</span>
                        </Button>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}

            {/* Conversation Starter Suggestions (shown when only welcome message exists) */}
            {messages.length === 1 && (
              <div className="mt-3 space-y-2 pt-1">
                <p className="text-[14.5px] font-bold text-[#051b34]">
                  {T("Suggested questions:")}
                </p>
                <div className="flex flex-col gap-2">
                  {CONVERSATION_STARTERS.map((prompt) => (
                    <button
                      key={prompt}
                      type="button"
                      onClick={() => handleSend(prompt)}
                      className="group flex w-full items-center justify-between rounded-[18px] border border-[#dce6f2] bg-white px-4 py-2.5 text-left text-[13.5px] font-normal text-[#0f172a] shadow-2xs transition hover:border-[#1b58a8] hover:bg-[#f8faff]"
                    >
                      <span className="pr-2">{prompt}</span>
                      <svg
                        viewBox="0 0 24 24"
                        className="h-4 w-4 flex-none text-[#0f172a] transition-transform duration-200 group-hover:translate-x-0.5 fill-none stroke-current [stroke-linecap:round] [stroke-linejoin:round] [stroke-width:2.5]"
                      >
                        <polyline points="9 18 15 12 9 6" />
                      </svg>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Loading / Typing Indicator */}
            {isLoading && (
              <div className="flex items-start gap-2.5">
                <div className="mt-0.5 flex h-8 w-8 flex-none items-center justify-center rounded-full bg-white border border-[#cbe0f8] text-[12px] font-bold text-[#051b34] shadow-xs">
                  AI
                </div>
                <div className="rounded-[18px] rounded-tl-sm bg-[#eef5fc] px-4 py-3 shadow-xs">
                  <div className="flex items-center gap-1.5 py-0.5">
                    <span className="h-2 w-2 animate-bounce rounded-full bg-[#8a95a8] [animation-delay:-0.3s]" />
                    <span className="h-2 w-2 animate-bounce rounded-full bg-[#8a95a8] [animation-delay:-0.15s]" />
                    <span className="h-2 w-2 animate-bounce rounded-full bg-[#8a95a8]" />
                  </div>
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Input Footer */}
          <div className="border-t border-[#e8edf5] bg-white p-3.5">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSend();
              }}
              className="flex items-center gap-2.5"
            >
              <input
                ref={inputRef}
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder={T("Type your message...")}
                maxLength={500}
                disabled={isLoading}
                className="flex-1 rounded-full border border-[#bfdbfe] bg-white px-4 py-2.5 text-[14px] text-[#051b34] placeholder-[#94a3b8] transition focus:border-[#1b58a8] focus:outline-none focus:ring-1 focus:ring-[#1b58a8]/20"
              />

              <button
                type="submit"
                disabled={!input.trim() || isLoading}
                aria-label="Send message"
                className="grid h-11 w-11 flex-none place-items-center rounded-full bg-[#051b34] text-white shadow-md transition hover:bg-[#0c2a52] active:scale-95 disabled:cursor-not-allowed disabled:opacity-40"
              >
                {/* Solid Paper Plane Icon tilted */}
                <svg
                  viewBox="0 0 24 24"
                  className="h-5 w-5 fill-current transform rotate-[-25deg] translate-x-0.5"
                >
                  <path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z" />
                </svg>
              </button>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
