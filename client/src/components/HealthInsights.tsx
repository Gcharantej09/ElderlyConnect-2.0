import { Activity, Droplets, Heart, Moon } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useLanguage } from "@/contexts/LanguageContext";

export type HealthReading = {
  heartRate: number | null;
  steps: number | null;
  bloodOxygen: number | null;
  sleepQuality: string | null;
  recordedAt?: string | null;
};

type Insight = {
  icon: typeof Heart;
  title: string;
  description: string;
  tone: "good" | "warn" | "neutral";
};

const TONE_CLASSES: Record<Insight["tone"], string> = {
  good: "bg-secondary/20 border-secondary",
  warn: "bg-accent/20 border-accent",
  neutral: "bg-muted/40 border-border",
};

const ICON_CLASSES: Record<Insight["tone"], string> = {
  good: "text-secondary",
  warn: "text-accent",
  neutral: "text-muted-foreground",
};

type Translate = (key: string, vars?: Record<string, string | number>) => string;

function buildInsights(health: HealthReading | null, t: Translate): Insight[] {
  if (
    !health ||
    (health.heartRate == null &&
      health.steps == null &&
      health.bloodOxygen == null &&
      !health.sleepQuality)
  ) {
    return [
      {
        icon: Activity,
        title: t("insights.noDataTitle"),
        description: t("insights.noDataDesc"),
        tone: "neutral",
      },
    ];
  }

  const insights: Insight[] = [];

  if (health.steps != null) {
    if (health.steps >= 6000) {
      insights.push({
        icon: Activity,
        title: t("insights.stepsGoodTitle"),
        description: t("insights.stepsGoodDesc", { steps: health.steps.toLocaleString() }),
        tone: "good",
      });
    } else {
      insights.push({
        icon: Activity,
        title: t("insights.stepsKeepTitle"),
        description: t("insights.stepsKeepDesc", { steps: health.steps.toLocaleString() }),
        tone: "neutral",
      });
    }
  }

  if (health.heartRate != null) {
    if (health.heartRate >= 60 && health.heartRate <= 100) {
      insights.push({
        icon: Heart,
        title: t("insights.heartHealthyTitle"),
        description: t("insights.heartHealthyDesc", { rate: health.heartRate }),
        tone: "good",
      });
    } else if (health.heartRate < 60) {
      insights.push({
        icon: Heart,
        title: t("insights.heartLowTitle"),
        description: t("insights.heartLowDesc", { rate: health.heartRate }),
        tone: "warn",
      });
    } else {
      insights.push({
        icon: Heart,
        title: t("insights.heartHighTitle"),
        description: t("insights.heartHighDesc", { rate: health.heartRate }),
        tone: "warn",
      });
    }
  }

  if (health.bloodOxygen != null) {
    if (health.bloodOxygen >= 95) {
      insights.push({
        icon: Droplets,
        title: t("insights.oxygenNormalTitle"),
        description: t("insights.oxygenNormalDesc", { value: health.bloodOxygen }),
        tone: "good",
      });
    } else {
      insights.push({
        icon: Droplets,
        title: t("insights.oxygenLowTitle"),
        description: t("insights.oxygenLowDesc", { value: health.bloodOxygen }),
        tone: "warn",
      });
    }
  }

  if (health.sleepQuality) {
    insights.push({
      icon: Moon,
      title: t("insights.sleepTitle"),
      description: t("insights.sleepDesc", { quality: health.sleepQuality }),
      tone: "neutral",
    });
  }

  return insights.slice(0, 4);
}

export function HealthInsights({
  health,
  demo = false,
}: {
  health: HealthReading | null;
  demo?: boolean;
}) {
  const { t } = useLanguage();
  const insights = buildInsights(health, t);

  return (
    <Card data-testid="section-ai-health-insights">
      <CardHeader>
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <div>
            <CardTitle className="text-2xl">{t("insights.title")}</CardTitle>
            <CardDescription>{t("insights.subtitle")}</CardDescription>
          </div>
          <Badge variant={demo ? "secondary" : health ? "default" : "secondary"}>
            {demo ? t("insights.demo") : health ? t("insights.latest") : t("insights.noData")}
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {insights.map((insight, index) => (
          <div
            key={index}
            className={`p-6 rounded-lg border-2 ${TONE_CLASSES[insight.tone]}`}
            data-testid={`insight-${index}`}
          >
            <div className="flex items-start gap-4">
              <insight.icon className={`h-8 w-8 flex-shrink-0 mt-1 ${ICON_CLASSES[insight.tone]}`} />
              <div>
                <h3 className="text-xl font-semibold mb-2">{insight.title}</h3>
                <p className="text-lg leading-relaxed text-muted-foreground">{insight.description}</p>
              </div>
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
