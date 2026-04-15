"use client";

import type { Platform, Tone } from "@/lib/prompt";
import { useMemo, useState } from "react";

export type GeneratorValues = {
  niche: string;
  goal: string;
  platform: Platform;
  tone: Tone;
};

const PLATFORMS: Platform[] = ["Instagram", "Email", "LinkedIn", "Telegram"];
const TONES: Tone[] = ["friendly", "aggressive", "professional"];

export function GeneratorForm(props: {
  disabled?: boolean;
  isLoading?: boolean;
  initialValues?: Partial<GeneratorValues>;
  onGenerate: (values: GeneratorValues) => void;
}) {
  const [niche, setNiche] = useState(props.initialValues?.niche ?? "");
  const [goal, setGoal] = useState(props.initialValues?.goal ?? "");
  const [platform, setPlatform] = useState<Platform>(
    props.initialValues?.platform ?? "Email",
  );
  const [tone, setTone] = useState<Tone>(props.initialValues?.tone ?? "friendly");

  const canSubmit = useMemo(() => {
    if (props.disabled || props.isLoading) return false;
    return niche.trim().length > 0 && goal.trim().length > 0;
  }, [goal, niche, props.disabled, props.isLoading]);

  return (
    <form
      className="w-full rounded-2xl border border-black/5 bg-white p-5 shadow-sm sm:p-6"
      onSubmit={(e) => {
        e.preventDefault();
        if (!canSubmit) return;
        props.onGenerate({
          niche: niche.trim(),
          goal: goal.trim(),
          platform,
          tone,
        });
      }}
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="grid gap-1.5">
          <span className="text-sm font-medium text-zinc-900">Niche</span>
          <input
            value={niche}
            onChange={(e) => setNiche(e.target.value)}
            placeholder="e.g., fitness coaches, B2B SaaS, real estate agents"
            className="h-11 w-full rounded-xl border border-zinc-200 bg-white px-3 text-zinc-900 shadow-sm outline-none transition focus:border-zinc-300 focus:ring-4 focus:ring-zinc-100 disabled:opacity-60"
            disabled={props.disabled || props.isLoading}
            autoComplete="off"
            spellCheck={false}
          />
        </label>

        <label className="grid gap-1.5">
          <span className="text-sm font-medium text-zinc-900">Goal</span>
          <input
            value={goal}
            onChange={(e) => setGoal(e.target.value)}
            placeholder="e.g., book more discovery calls, increase replies"
            className="h-11 w-full rounded-xl border border-zinc-200 bg-white px-3 text-zinc-900 shadow-sm outline-none transition focus:border-zinc-300 focus:ring-4 focus:ring-zinc-100 disabled:opacity-60"
            disabled={props.disabled || props.isLoading}
            autoComplete="off"
            spellCheck={false}
          />
        </label>

        <label className="grid gap-1.5">
          <span className="text-sm font-medium text-zinc-900">Platform</span>
          <select
            value={platform}
            onChange={(e) => setPlatform(e.target.value as Platform)}
            className="h-11 w-full rounded-xl border border-zinc-200 bg-white px-3 text-zinc-900 shadow-sm outline-none transition focus:border-zinc-300 focus:ring-4 focus:ring-zinc-100 disabled:opacity-60"
            disabled={props.disabled || props.isLoading}
          >
            {PLATFORMS.map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>
        </label>

        <label className="grid gap-1.5">
          <span className="text-sm font-medium text-zinc-900">Tone</span>
          <select
            value={tone}
            onChange={(e) => setTone(e.target.value as Tone)}
            className="h-11 w-full rounded-xl border border-zinc-200 bg-white px-3 text-zinc-900 shadow-sm outline-none transition focus:border-zinc-300 focus:ring-4 focus:ring-zinc-100 disabled:opacity-60"
            disabled={props.disabled || props.isLoading}
          >
            {TONES.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="mt-5 flex items-center justify-between gap-3">
        <p className="text-sm text-zinc-600">
          Generate 10 short cold messages optimized for replies.
        </p>

        <button
          type="submit"
          disabled={!canSubmit}
          className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-zinc-900 px-4 text-sm font-semibold text-white shadow-sm transition hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {props.isLoading ? (
            <>
              <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
              Generating messages...
            </>
          ) : (
            "Generate"
          )}
        </button>
      </div>
    </form>
  );
}

