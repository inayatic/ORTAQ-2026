import Link from "next/link";
import Picker from "./Picker";
import Header from "./Header";
import { Alert } from "./ui";
import LangSync from "@/lib/LangSync";
import { loadScenarios } from "@/lib/scenarios";
import { getDict, parseLang } from "@/lib/i18n";

export const dynamic = "force-dynamic";

export default async function Home({ searchParams }: { searchParams: Promise<{ lang?: string }> }) {
  const lang = parseLang((await searchParams).lang);
  const t = getDict(lang);
  const steps = [t.how_1, t.how_2, t.how_3];
  return (
    <main>
      <LangSync lang={lang} title={t.title} />
      <Header lang={lang} pills />
      <section className="py-4">
        <h1 className="text-3xl font-bold leading-tight">{t.hero_title}</h1>
        <p className="mt-2 text-slate-700">{t.hero_sub}</p>
        <Alert tone="warning" className="mt-3">
          {t.disclaimer}
        </Alert>
      </section>

      <section aria-labelledby="how">
        <h2 id="how" className="font-semibold">
          {t.how_title}
        </h2>
        <ol className="mt-2 grid gap-2 sm:grid-cols-3">
          {steps.map((s, i) => (
            <li key={i} className="flex items-start gap-3 rounded-xl border border-slate-200 bg-white p-3 text-sm">
              <span aria-hidden className="flex size-7 shrink-0 items-center justify-center rounded-full bg-brand-100 font-bold text-brand-800">
                {i + 1}
              </span>
              {s}
            </li>
          ))}
        </ol>
      </section>

      <section className="mt-6" aria-labelledby="pick">
        <h2 id="pick" className="text-xl font-bold">
          {t.pick_title}
        </h2>
        <p className="text-sm text-slate-700">{t.pick_sub}</p>
        <Picker
          lang={lang}
          t={t}
          items={loadScenarios().map((s) => ({ id: s.id, icon: s.icon, title: s.title[lang], situation: s.situation[lang], goal: s.student_goal[lang] }))}
        />
      </section>
      <p className="mt-6 flex flex-wrap gap-x-4 gap-y-1 text-sm">
        <Link href={`/stats?lang=${lang}`} className="underline">
          {t.stats_link}
        </Link>
        <Link href={`/about?lang=${lang}`} className="underline">
          {t.about_link}
        </Link>
      </p>
    </main>
  );
}
