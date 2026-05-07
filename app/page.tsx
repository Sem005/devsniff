"use client";

import { useTranslation } from "react-i18next";
import { LanguageSwitcher } from "@/src/components/language-switcher";
import { DevSniffStarter } from "@/src/panel/devsniff-starter";

export default function Home() {
  const { t } = useTranslation();

  return (
    <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-8 px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
      <section className="glass-panel overflow-hidden rounded-[32px]">
        <div className="grid gap-8 px-6 py-8 lg:grid-cols-[1.1fr_0.9fr] lg:px-10 lg:py-10">
          <div>
            <p className="text-xs uppercase tracking-[0.34em] text-[var(--ink-soft)]">
              {t("home.eyebrow")}
            </p>
            <h1 className="mt-4 max-w-3xl text-4xl font-semibold leading-tight text-[var(--ink-strong)] sm:text-5xl">
              {t("home.title")}
            </h1>
            <p className="mt-5 max-w-2xl text-base leading-8 text-[var(--ink-soft)] sm:text-lg">
              {t("home.description")}
            </p>

            <div className="mt-8 flex flex-wrap gap-3">
              <Badge>{t("home.badges.sessionCapture")}</Badge>
              <Badge>{t("home.badges.requestExplorer")}</Badge>
              <Badge>{t("home.badges.smartCleaning")}</Badge>
              <Badge>{t("home.badges.codeGeneration")}</Badge>
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-1">
            <div className="flex justify-end">
              <LanguageSwitcher />
            </div>
            <FeatureCard
              kicker={t("home.cards.wired.kicker")}
              title={t("home.cards.wired.title")}
              copy={t("home.cards.wired.copy")}
            />
            <FeatureCard
              kicker={t("home.cards.nextStep.kicker")}
              title={t("home.cards.nextStep.title")}
              copy={t("home.cards.nextStep.copy")}
            />
          </div>
        </div>
      </section>

      <DevSniffStarter />

      {/* <section className="grid gap-4 lg:grid-cols-3">
        <FeatureCard
          kicker={t("home.cards.architecture.kicker")}
          title={t("home.cards.architecture.title")}
          copy={t("home.cards.architecture.copy")}
        />
        <FeatureCard
          kicker={t("home.cards.workflow.kicker")}
          title={t("home.cards.workflow.title")}
          copy={t("home.cards.workflow.copy")}
        />
        <FeatureCard
          kicker={t("home.cards.delivery.kicker")}
          title={t("home.cards.delivery.title")}
          copy={t("home.cards.delivery.copy")}
        />
      </section> */}
    </main>
  );
}

function Badge({ children }: { children: React.ReactNode }) {
  return (
    <span className="rounded-full border border-white/12 bg-white/4 px-4 py-2 text-xs font-medium uppercase tracking-[0.22em] text-[var(--ink-strong)]">
      {children}
    </span>
  );
}

function FeatureCard({
  copy,
  kicker,
  title,
}: {
  copy: string;
  kicker: string;
  title: string;
}) {
  return (
    <article className="glass-panel rounded-[26px] p-5">
      <p className="text-xs uppercase tracking-[0.24em] text-[var(--ink-soft)]">
        {kicker}
      </p>
      <h2 className="mt-3 text-2xl font-semibold text-[var(--ink-strong)]">
        {title}
      </h2>
      <p className="mt-3 text-sm leading-7 text-[var(--ink-soft)]">{copy}</p>
    </article>
  );
}
