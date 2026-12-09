"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { X } from "lucide-react";
import Link from "next/link";
import { apiRequest } from "@/lib/api";
import { answerCleanupQuestion, askRatelCopy, routeRatelsQuestion } from "@/lib/ask-ratel";
import { retrieveRatelsKnowledge } from "@/lib/ask-ratel-retrieval";
import type { RatelsAnswer } from "@/lib/ask-ratel-topics";
import type { EventInstance } from "@/lib/types";

type SourceLink = { href: string; label: string };
type Message = RatelsAnswer & { from: "ratel" | "visitor"; sources?: SourceLink[] };

export function AskRatel() {
  const [open, setOpen] = useState(false);
  const [question, setQuestion] = useState("");
  const [busy, setBusy] = useState(false);
  const [cleanupContext, setCleanupContext] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const copy = askRatelCopy;
  const launcher = useRef<HTMLButtonElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const log = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (open) input.current?.focus();
  }, [open]);

  useEffect(() => {
    if (open && log.current) log.current.scrollTop = log.current.scrollHeight;
  }, [open, messages, busy]);

  function close() {
    setOpen(false);
    launcher.current?.focus();
  }

  async function send(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const text = question.trim();
    if (!text || busy) return;

    setMessages((previous) => [...previous, { from: "visitor", text }]);
    setQuestion("");
    input.current?.focus();

    const routed = routeRatelsQuestion(text, cleanupContext);
    if (retrieveRatelsKnowledge(text).length) {
      setCleanupContext(false);
      setBusy(true);
      try {
        const response = await fetch("/api/ask-ratel", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ question: text }),
          signal: AbortSignal.timeout(12000),
        });
        if (response.ok) {
          const { answer } = await response.json();
          if (answer) {
            setMessages((previous) => [...previous, { from: "ratel", ...answer }]);
            return;
          }
        }
      } catch {
        // Use the existing reply if the website endpoint is unavailable.
      } finally {
        setBusy(false);
      }
    }

    if (routed.kind === "reply") {
      setMessages((previous) => [...previous, { from: "ratel", ...routed.answer }]);
      if (routed.answer.link) setCleanupContext(false);
      return;
    }

    setCleanupContext(true);
    setBusy(true);

    let reply: string;
    try {
      const events = await apiRequest<EventInstance[]>("/activities/events?published_only=true", {
        cache: "no-store",
        signal: AbortSignal.timeout(15000),
      });
      reply = answerCleanupQuestion(text, events ?? [], Date.now(), !/\b(?:clean\s*ups?|sanitation events?)\b/i.test(text));
    } catch {
      reply = copy.unavailable;
    } finally {
      setBusy(false);
    }
    setMessages((previous) => [...previous, { from: "ratel", text: reply }]);
  }

  return (
    <div>
      {open && (
        <section
          id="ask-ratel-panel"
          aria-labelledby="ask-ratel-title"
          onKeyDown={(event) => {
            if (event.key === "Escape") close();
          }}
          className="absolute right-3 top-full z-40 mt-2 flex max-h-[calc(100dvh-8rem)] w-[calc(100vw-1.5rem)] sm:right-0 flex-col overflow-hidden rounded-2xl border border-emerald-100 bg-white shadow-xl sm:w-96"
        >
          <div className="flex items-center justify-between gap-2 bg-emerald-800 px-4 py-2 text-white">
            <h2 id="ask-ratel-title" className="font-semibold">Ask Ratel AI</h2>
            <button type="button" aria-label="Close Ask Ratel" onClick={close} className="rounded-md p-2 hover:bg-emerald-700">
              <X size={20} aria-hidden="true" />
            </button>
          </div>
          <div ref={log} role="log" aria-label="Ask Ratel conversation" className="flex min-h-0 flex-col gap-3 overflow-y-auto p-4 text-sm">
            <p className="max-w-[90%] self-start rounded-2xl bg-gray-100 px-3 py-2 text-gray-900">
              <span className="sr-only">Ask Ratel: </span>
              {copy.greeting}
            </p>
            {messages.map(({ from, text, link, sources }, index) => (
              <p
                key={index}
                className={`max-w-[90%] break-words rounded-2xl px-3 py-2 ${
                  from === "visitor" ? "self-end bg-emerald-800 text-white" : "self-start bg-gray-100 text-gray-900"
                }`}
              >
                <span className="sr-only">{from === "visitor" ? "You: " : "Ask Ratel: "}</span>
                {text}
                {(sources ?? (link ? [link] : [])).map(({ href, label }) => (
                  <Link key={href} href={href} onClick={close} className="mt-1 block font-semibold text-emerald-800 underline">
                    {label}
                  </Link>
                ))}
              </p>
            ))}
            {busy && <p className="text-gray-600">Looking that up…</p>}
          </div>
          <form onSubmit={send} className="flex gap-2 border-t border-gray-200 p-3">
            <input
              ref={input}
              aria-label="Your question for Ask Ratel"
              placeholder={copy.placeholder}
              maxLength={250}
              value={question}
              onChange={(event) => setQuestion(event.target.value)}
              className="min-w-0 flex-1 rounded-lg border border-gray-300 px-3 py-2 focus-visible:outline-emerald-700"
            />
            <button type="submit" disabled={busy || !question.trim()} className="rounded-lg bg-emerald-800 px-3 py-2 font-medium text-white disabled:opacity-50">
              Send
            </button>
          </form>
        </section>
      )}
      <button
        ref={launcher}
        type="button"
        aria-expanded={open}
        aria-controls={open ? "ask-ratel-panel" : undefined}
        onClick={() => open ? close() : setOpen(true)}
        className="whitespace-nowrap rounded-lg px-1.5 py-2 text-xs font-bold text-emerald-800 hover:bg-emerald-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-emerald-800 sm:px-2.5"
      >
        Ask Ratel AI
      </button>
    </div>
  );
}
