"use client";

import { GeneratorForm, type GeneratorValues } from "@/components/GeneratorForm";
import { Results } from "@/components/Results";
import { useEffect, useMemo, useState } from "react";

const LIMIT = 3;
const STORAGE_KEY = "cmg_generations_v1";

function getStoredCount() {
  if (typeof window === "undefined") return 0;
  const raw = window.localStorage.getItem(STORAGE_KEY);
  const n = raw ? Number(raw) : 0;
  return Number.isFinite(n) && n > 0 ? Math.floor(n) : 0;
}

function setStoredCount(n: number) {
  window.localStorage.setItem(STORAGE_KEY, String(n));
}

export default function Home() {
  const [messages, setMessages] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [count, setCount] = useState(0);

  useEffect(() => {
    setCount(getStoredCount());
  }, []);

  const remaining = useMemo(() => Math.max(0, LIMIT - count), [count]);
  const limitReached = count >= LIMIT;

  async function generate(values: GeneratorValues) {
    setError(null);
    setIsLoading(true);

    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });

      if (!res.ok) {
        const body = (await res.json().catch(() => null)) as
          | { error?: string; detail?: string }
          | null;
        const msg = body?.error
          ? `${body.error}${body.detail ? ` (${body.detail})` : ""}`
          : "Request failed.";
        throw new Error(msg);
      }

      const data = (await res.json()) as unknown;
      if (!Array.isArray(data) || !data.every((x) => typeof x === "string")) {
        throw new Error("Unexpected API response.");
      }

      setMessages(data);

      const next = count + 1;
      setCount(next);
      setStoredCount(next);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong.");
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="min-h-full bg-zinc-50">
      <div className="mx-auto w-full max-w-3xl px-4 py-10 sm:px-6 sm:py-14">
        <header className="mb-7 flex flex-col items-center text-center">
          <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-black/5 bg-white px-3 py-1.5 text-sm text-zinc-700 shadow-sm">
            <span className="h-2 w-2 rounded-full bg-emerald-500" />
            AI cold outreach, optimized for replies
          </div>
          <h1 className="text-balance text-3xl font-semibold tracking-tight text-zinc-900 sm:text-4xl">
            Cold Message Generator
          </h1>
          <p className="mt-2 max-w-xl text-pretty text-base leading-7 text-zinc-600">
            Generate 10 short, human-sounding outreach messages tailored to your
            niche, goal, platform, and tone.
          </p>

          <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
            <span className="rounded-full border border-black/5 bg-white px-3 py-1.5 text-sm text-zinc-700 shadow-sm">
              Free generations left: <span className="font-semibold">{remaining}</span>
            </span>
            <span className="rounded-full border border-black/5 bg-white px-3 py-1.5 text-sm text-zinc-700 shadow-sm">
              {LIMIT} / {LIMIT} free cap
            </span>
          </div>
        </header>

        {limitReached ? (
          <section className="rounded-2xl border border-black/5 bg-white p-7 shadow-sm">
            <h2 className="text-xl font-semibold text-zinc-900">
              Limit reached. Upgrade to Pro to continue.
            </h2>
            <p className="mt-2 text-sm leading-6 text-zinc-600">
              You’ve used all {LIMIT} free generations. Pro will unlock unlimited
              generations and faster workflows.
            </p>

            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              <div className="rounded-2xl border border-zinc-200 bg-zinc-50 p-5">
                <p className="text-sm font-semibold text-zinc-900">Free</p>
                <p className="mt-1 text-2xl font-semibold text-zinc-900">$0</p>
                <ul className="mt-3 space-y-2 text-sm text-zinc-700">
                  <li>3 generations total</li>
                  <li>10 messages per generation</li>
                  <li>Copy to clipboard</li>
                </ul>
              </div>

              <div className="rounded-2xl border border-zinc-900 bg-zinc-900 p-5 text-white shadow-sm">
                <p className="text-sm font-semibold text-white/90">Pro</p>
                <p className="mt-1 text-2xl font-semibold text-white">
                  Unlimited
                </p>
                <ul className="mt-3 space-y-2 text-sm text-white/90">
                  <li>Unlimited generations</li>
                  <li>Better message variety</li>
                  <li>Save templates (coming soon)</li>
                </ul>
                <button
                  type="button"
                  className="mt-4 inline-flex h-11 w-full items-center justify-center rounded-xl bg-white px-4 text-sm font-semibold text-zinc-900 transition hover:bg-zinc-100"
                  onClick={() => {
                    // MVP placeholder (no real payments yet).
                    alert("Upgrade (coming soon)");
                  }}
                >
                  Upgrade (coming soon)
                </button>
              </div>
            </div>
          </section>
        ) : (
          <div className="space-y-6">
            <GeneratorForm isLoading={isLoading} onGenerate={generate} />

            {error ? (
              <div className="rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">
                {error}
              </div>
            ) : null}

            {isLoading && messages.length === 0 ? (
              <div className="grid gap-3">
                {Array.from({ length: 4 }).map((_, i) => (
                  <div
                    key={i}
                    className="h-24 animate-pulse rounded-2xl border border-black/5 bg-white p-4 shadow-sm"
                  >
                    <div className="h-3 w-2/3 rounded bg-zinc-100" />
                    <div className="mt-3 h-3 w-5/6 rounded bg-zinc-100" />
                    <div className="mt-3 h-3 w-1/2 rounded bg-zinc-100" />
                  </div>
                ))}
              </div>
            ) : null}

            {messages.length > 0 ? <Results messages={messages} /> : null}

            <section className="rounded-2xl border border-black/5 bg-white p-6 shadow-sm">
              <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
                <div>
                  <h2 className="text-base font-semibold text-zinc-900">
                    Pricing
                  </h2>
                  <p className="text-sm text-zinc-600">Simple and transparent.</p>
                </div>
                <button
                  type="button"
                  className="mt-3 inline-flex h-10 items-center justify-center rounded-xl border border-zinc-200 bg-white px-4 text-sm font-semibold text-zinc-900 shadow-sm transition hover:bg-zinc-50 sm:mt-0"
                  onClick={() => alert("Upgrade (coming soon)")}
                >
                  Upgrade (coming soon)
                </button>
              </div>

              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                <div className="rounded-2xl border border-zinc-200 bg-zinc-50 p-5">
                  <p className="text-sm font-semibold text-zinc-900">Free</p>
                  <p className="mt-1 text-2xl font-semibold text-zinc-900">$0</p>
                  <p className="mt-2 text-sm text-zinc-700">
                    3 generations total (10 messages each).
                  </p>
                </div>
                <div className="rounded-2xl border border-zinc-200 bg-white p-5">
                  <p className="text-sm font-semibold text-zinc-900">Pro</p>
                  <p className="mt-1 text-2xl font-semibold text-zinc-900">
                    Unlimited
                  </p>
                  <p className="mt-2 text-sm text-zinc-700">
                    Unlimited generations. More features coming soon.
                  </p>
                </div>
              </div>
            </section>
          </div>
        )}

        <footer className="mt-10 text-center text-xs text-zinc-500">
          Tip: for best replies, keep the first message about them—not you.
        </footer>
      </div>
    </div>
  );
}
