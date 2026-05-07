"use client";

import { useTranslation } from "react-i18next";
import { MetricCard } from "@/src/panel/components/metric-card";

interface StarterMetricsProps {
  capturedCount: number;
  headerCount: number;
  visibleCount: number;
}

export function StarterMetrics({
  capturedCount,
  headerCount,
  visibleCount,
}: StarterMetricsProps) {
  const { t } = useTranslation();

  return (
    <div className="grid gap-4 md:grid-cols-3">
      <MetricCard
        label={t("starter.metrics.captured.label")}
        value={String(capturedCount)}
        helper={t("starter.metrics.captured.helper")}
      />
      <MetricCard
        label={t("starter.metrics.visible.label")}
        value={String(visibleCount)}
        helper={t("starter.metrics.visible.helper")}
      />
      <MetricCard
        label={t("starter.metrics.headers.label")}
        value={String(headerCount)}
        helper={t("starter.metrics.headers.helper")}
      />
    </div>
  );
}
