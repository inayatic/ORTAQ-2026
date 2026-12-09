"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import Best from "./Best";
import { btn } from "./ui";
import { LEVELS, type Dict, type Lang, type Level } from "@/lib/i18n";

export type Item = { id: string; icon: string; title: string; situation: string; goal: string };

// Выбор в два касания: ситуация → окно со сложностью → «Начать разговор».
export default function Picker({ items, lang, t }: { items: Item[]; lang: Lang; t: Dict }) {
  const [open, setOpen] = useState<Item | null>(null);
  const [level, setLevel] = useState<Level>("soft");
  const sheet = useRef<HTMLDivElement>(null);
  const [desc, setDesc] = useState("");
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState("");
  const [err, setErr] = useState("");
  const [matched, setMatched] = useState(false);

  async function match(e: React.FormEvent) {
    e.preventDefault();
    if (busy || !desc.trim()) return;
    setBusy(true);
    setErr("");
    setNote("");
    try {
      const res = await fetch("/api/match", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ text: desc, lang }) });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setErr(t[data.error === "injection" ? "err_injection" : data.error === "rate_limited" ? "err_rate" : "err_generic"]);
        return;
      }
      const found = items.find((i) => i.id === data.scenarioId);
      if (!found) return setNote(t.match_none);
      try {
        sessionStorage.setItem(`ortaq:ctxin:${found.id}`, desc.trim());
      } catch {}
      setMatched(true);
      setNote(t.match_found);
      setOpen(found);
    } catch {
      setErr(t.err_generic);
    } finally {
      setBusy(false);
    }
  }

  useEffect(() => {
    if (!open) return;
    sheet.current?.focus();
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setOpen(null);
    window.addEventListener("keydown", esc);
    return () => window.removeEventListener("keydown", esc);
  }, [open]);

  return (
    <>
      <form onSubmit={match} className="mt-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <h2 className="text-lg font-bold">{t.match_title}</h2>
        <p className="text-sm text-slate-700">{t.match_sub}</p>
        <label className="sr-only" htmlFor="desc">
          {t.match_title}
        </label>
        <textarea
          id="desc"
          value={desc}
          maxLength={500}
          rows={3}
          placeholder={t.match_ph}
          onChange={(e) => setDesc(e.target.value)}
          className="mt-2 w-full rounded-xl border-2 border-slate-300 bg-white p-3 focus:border-brand-700"
        />
        <button disabled={busy || !desc.trim()} className={`${btn.primary} mt-2 w-full`}>
          {busy ? t.match_busy : `${t.match_btn} →`}
        </button>
        {err && (
          <p role="alert" className="mt-2 rounded-xl bg-red-50 px-3 py-2 text-sm text-red-800">
            {err}
          </p>
        )}
        {note && (
          <p role="status" className="mt-2 rounded-xl bg-sky-50 px-3 py-2 text-sm text-sky-900">
            {note}
          </p>
        )}
      </form>

      <h2 className="mt-6 text-lg font-bold">{t.or_pick}</h2>
      <ul className="mt-2 space-y-3">
        {items.map((s) => (
          <li key={s.id}>
            <button
              type="button"
              onClick={() => {
                setMatched(false);
                setOpen(s);
              }}
              className="flex min-h-16 w-full items-center gap-3 rounded-2xl border border-slate-200 bg-white p-4 text-left shadow-sm hover:border-brand-700"
            >
              <span aria-hidden className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-2xl">
                {s.icon}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block font-semibold">{s.title}</span>
                <span className="block text-sm text-slate-700">{s.situation}</span>
                <Best id={s.id} label={t.best_prev} />
              </span>
              <span aria-hidden className="text-xl text-slate-500">›</span>
            </button>
          </li>
        ))}
      </ul>

      {open && (
        <div className="fixed inset-0 z-30 flex items-end justify-center bg-slate-900/50" onClick={() => setOpen(null)}>
          <div
            ref={sheet}
            role="dialog"
            aria-modal="true"
            aria-label={open.title}
            tabIndex={-1}
            onClick={(e) => e.stopPropagation()}
            className="max-h-[92dvh] w-full max-w-[720px] overflow-y-auto rounded-t-3xl bg-white px-4 pb-6 pt-3 shadow-2xl outline-none"
          >
            <div aria-hidden className="mx-auto h-1 w-10 rounded-full bg-slate-300" />
            <div className="mt-3 flex items-start justify-between gap-2">
              <div>
                <p className="text-sm font-semibold text-brand-700">{open.title}</p>
                <h2 className="text-xl font-bold">{t.sheet_level}</h2>
              </div>
              <button type="button" onClick={() => setOpen(null)} className="min-h-11 rounded-xl px-3 text-sm font-medium text-slate-700">
                {t.close}
              </button>
            </div>
            {matched && <p className="mt-2 rounded-xl bg-sky-50 px-3 py-2 text-sm text-sky-900">{t.match_found}</p>}
            <p className="mt-2 text-sm">
              <b>{t.goal}:</b> {open.goal}
            </p>
            <fieldset className="mt-3 space-y-2">
              <legend className="sr-only">{t.level}</legend>
              {LEVELS.map((lv) => (
                <label key={lv} className="block cursor-pointer">
                  <input type="radio" name="level" value={lv} checked={level === lv} onChange={() => setLevel(lv)} className="peer sr-only" />
                  <span className="flex min-h-14 items-center gap-3 rounded-xl border border-slate-300 px-3 py-2 peer-checked:border-2 peer-checked:border-brand-700 peer-checked:bg-brand-50 peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-brand-700">
                    <span aria-hidden className={`size-5 shrink-0 rounded-full border-2 ${level === lv ? "border-[6px] border-brand-700" : "border-slate-400"}`} />
                    <span>
                      <span className="block font-semibold">{t[`level_${lv}`]}</span>
                      <span className="block text-sm text-slate-700">{t[`level_desc_${lv}`]}</span>
                    </span>
                  </span>
                </label>
              ))}
            </fieldset>
            <Link href={`/scenario/${open.id}?lang=${lang}&level=${level}`} className={`${btn.primary} mt-4 w-full text-base`}>
              {t.start_talk} →
            </Link>
            <p className="mt-2 text-center text-xs text-slate-600">{t.scenario_time}</p>
          </div>
        </div>
      )}
    </>
  );
}
