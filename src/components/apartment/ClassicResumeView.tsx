"use client";

import React from "react";
import { education, intelligenceFactory, resumeSkills } from "@/content/apartment";
import { site } from "@/content/site";

type ClassicResumeViewProps = {
  onBackToApartment: () => void;
  classicSlot: React.ReactNode;
};

/**
 * High-usability escape hatch: gives recruiters / busy visitors immediate access
 * to Jake's updated resume (including Intelligence Factory YC '26) + links,
 * followed seamlessly by the full original editorial portfolio.
 */
export function ClassicResumeView({ onBackToApartment, classicSlot }: ClassicResumeViewProps) {
  return (
    <div className="min-h-screen bg-paper text-ink">
      {/* Persistent Top Switcher Bar */}
      <div className="sticky top-0 z-50 border-b border-line bg-paper/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-5 py-3">
          <button
            type="button"
            onClick={onBackToApartment}
            className="inline-flex cursor-pointer items-center gap-2 rounded-full border-2 border-[#261E35] bg-[#38bdf8] px-4 py-1.5 text-xs font-bold text-[#261E35] shadow-[0_3px_0_#261E35] transition hover:bg-[#7dd3fc] active:translate-y-0.5 active:shadow-none"
            style={{ fontFamily: "var(--font-display), sans-serif" }}
          >
            ← Back to NYC Apartment
          </button>
          <div className="flex flex-wrap items-center gap-4 text-xs font-medium text-ink-soft">
            <a href={`mailto:${site.email}`} className="hover:text-ink">
              Email
            </a>
            <a href={site.linkedin} target="_blank" rel="noopener noreferrer" className="hover:text-ink">
              LinkedIn
            </a>
            <a href={site.github} target="_blank" rel="noopener noreferrer" className="hover:text-ink">
              GitHub
            </a>
            <a
              href={site.resume}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-full bg-ink px-3 py-1 text-paper transition hover:bg-accent"
            >
              Resume PDF ↗
            </a>
          </div>
        </div>
      </div>

      {/* Concise Updated Resume Snapshot (with new Intelligence Factory YC '26 experience!) */}
      <section className="border-b border-line bg-paper-deep/45">
        <div className="mx-auto max-w-4xl px-6 py-12">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-accent">Updated Resume Snapshot</p>
          <h1 className="mt-2 font-serif text-3xl sm:text-4xl">Jake Adler</h1>
          <p className="mt-2 text-sm leading-relaxed text-ink-soft">
            GTM Engineering Intern at Intelligence Factory (YC &apos;26) and former solo founder who built an
            AI-powered children&apos;s book company to $70K+ in revenue in 14 months.
          </p>

          <div className="mt-6 grid gap-5 md:grid-cols-2">
            {/* Current Role */}
            <div className="rounded-xl border border-line bg-paper p-5">
              <div className="flex items-baseline justify-between gap-2">
                <h2 className="font-serif text-lg">{intelligenceFactory.company}</h2>
                <span className="text-xs text-ink-soft">{intelligenceFactory.period}</span>
              </div>
              <p className="text-xs font-medium text-accent">{intelligenceFactory.role} · NYC</p>
              <ul className="mt-3 space-y-1.5 text-xs leading-relaxed text-ink-soft">
                {intelligenceFactory.highlights.map((h) => (
                  <li key={h.label}>
                    <strong className="text-ink">{h.label}:</strong> {h.detail}
                  </li>
                ))}
              </ul>
            </div>

            {/* Education & Skills */}
            <div className="flex flex-col justify-between gap-4">
              <div className="rounded-xl border border-line bg-paper p-5">
                <h2 className="font-serif text-lg">{education.school}</h2>
                <p className="text-xs font-medium text-accent">
                  {education.honors} · {education.degree}
                </p>
                <p className="mt-2 text-xs leading-relaxed text-ink-soft">{education.note}</p>
              </div>

              <div className="rounded-xl border border-line bg-paper p-5">
                <h2 className="font-serif text-lg">Skills</h2>
                <dl className="mt-2 space-y-1.5 text-xs">
                  {resumeSkills.map((s) => (
                    <div key={s.group}>
                      <dt className="inline font-semibold text-ink">{s.group}: </dt>
                      <dd className="inline text-ink-soft">{s.items}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Full Original Editorial Portfolio */}
      <div>{classicSlot}</div>
    </div>
  );
}
