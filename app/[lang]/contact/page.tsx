import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Providers } from "@/app/providers";
import { ContactForm } from "@/components/ContactForm";
import { NEW_TAB } from "@/lib/external-link";
import { JsonLd } from "@/components/JsonLd";
import { pageMetadata } from "@/lib/metadata";
import { sectionBreadcrumbs } from "@/lib/structured-data";
import { getDictionary } from "@/lib/dictionary";
import type { Locale } from "@/lib/i18n";

export async function generateMetadata({ params }: { params: Promise<{ lang: Locale }> }): Promise<Metadata> {
  const { lang } = await params;
  const { META } = getDictionary(lang);
  return pageMetadata({ lang, ...META.contact, path: "/contact" });
}

function Detail({ term, children }: { term: string; children: ReactNode }) {
  return (
    <div className="grid grid-cols-[96px_minmax(0,1fr)] gap-4 border-b border-ink-700 py-[18px] sm:grid-cols-[120px_minmax(0,1fr)]">
      <dt className="font-mono text-xs text-ink-400">{term}</dt>
      <dd>{children}</dd>
    </div>
  );
}

export default async function ContactPage({ params }: { params: Promise<{ lang: Locale }> }) {
  const { lang } = await params;
  const { CONTACT } = getDictionary(lang);
  const { details } = CONTACT;
  return (
    <div className="site-container grid grid-cols-1 items-start gap-x-14 gap-y-10 pt-20 pb-32 md:grid-cols-2 md:grid-rows-[auto_1fr] md:gap-y-7 md:pt-28">
      <JsonLd data={sectionBreadcrumbs(lang, "/contact")} />
      <div className="flex flex-col gap-7">
        <span className="font-mono text-[13px] text-accent">{CONTACT.label}</span>
        <h1 className="text-[clamp(48px,6vw,80px)] leading-[0.95] font-semibold tracking-[-0.045em]">{CONTACT.h1}</h1>
        <p className="text-lg leading-[1.6] text-ink-400">{CONTACT.intro}</p>
        <div className="flex flex-col gap-3">
          <span className="font-mono text-[13px] text-accent">{CONTACT.steps.label}</span>
          <ol className="flex flex-col border-t border-ink-600">
            {CONTACT.steps.items.map((s) => (
              <li key={s.n} className="grid grid-cols-[40px_minmax(0,1fr)] gap-x-3 border-b border-ink-700 py-4">
                <span className="pt-1 font-mono text-xs text-accent">{s.n}</span>
                <div className="flex flex-col gap-1">
                  <span className="text-[17px] font-medium tracking-[-0.01em]">{s.t}</span>
                  <span className="text-[15px] leading-[1.55] text-ink-400">{s.d}</span>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
      <div className="rounded-card border border-ink-700 bg-ink-900 p-6 elev [--elev:6px] md:row-span-2 md:p-10">
        <Providers>
          <ContactForm copy={CONTACT.form} success={CONTACT.success} />
        </Providers>
      </div>
      <dl className="reveal flex flex-col border-t border-ink-600">
        <Detail term={details.email}>
          <a href={`mailto:${CONTACT.email}`} className="break-words hover:text-accent">
            {CONTACT.email}
          </a>
        </Detail>
        <Detail term={details.phone}>
          <a href={CONTACT.phoneHref} className="hover:text-accent">
            {CONTACT.phone}
          </a>
        </Detail>
        <Detail term={details.where}>
          <span className="text-ink-200">{CONTACT.where}</span>
        </Detail>
        <Detail term={details.elsewhere}>
          <div className="flex flex-wrap gap-5">
            {CONTACT.socials.map((s) => (
              <a key={s.href} href={s.href} {...NEW_TAB} className="tap hover:text-accent">
                {s.label}
              </a>
            ))}
          </div>
        </Detail>
      </dl>
    </div>
  );
}
