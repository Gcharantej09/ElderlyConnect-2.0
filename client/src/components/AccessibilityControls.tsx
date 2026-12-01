import { useLocation } from "wouter";
import { Check, Languages, Palette, RotateCcw, Type } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useLanguage, type Language } from "@/contexts/LanguageContext";
import {
  useAccessibility,
  type AccentColor,
  type FontFamily,
  type LineSpacing,
  type TextSize,
} from "@/contexts/AccessibilityContext";
import { useTheme, type Theme } from "@/components/ThemeProvider";

const TEXT_SIZE_OPTIONS: { value: TextSize; sample: string }[] = [
  { value: "normal", sample: "18px" },
  { value: "large", sample: "22px" },
  { value: "xlarge", sample: "26px" },
  { value: "huge", sample: "32px" },
];

const FONT_OPTIONS: { value: FontFamily; family: string }[] = [
  { value: "default", family: "Inter, Roboto, system-ui, sans-serif" },
  { value: "serif", family: 'Georgia, "Times New Roman", serif' },
  { value: "rounded", family: '"Nunito", "Segoe UI", Verdana, sans-serif' },
  { value: "dyslexic", family: '"Comic Sans MS", "OpenDyslexic", "Trebuchet MS", sans-serif' },
];

const SPACING_OPTIONS: { value: LineSpacing; lineHeight: string }[] = [
  { value: "normal", lineHeight: "1.4" },
  { value: "relaxed", lineHeight: "1.75" },
  { value: "loose", lineHeight: "2" },
];

const THEME_OPTIONS: { value: Theme; swatch: string }[] = [
  { value: "light", swatch: "bg-white border-slate-300" },
  { value: "dark", swatch: "bg-slate-900 border-slate-700" },
  { value: "high-contrast", swatch: "bg-black border-yellow-400" },
  { value: "warm", swatch: "bg-amber-50 border-amber-300" },
];

const ACCENT_OPTIONS: { value: AccentColor; swatch: string }[] = [
  { value: "blue", swatch: "bg-blue-500" },
  { value: "green", swatch: "bg-green-600" },
  { value: "purple", swatch: "bg-purple-500" },
  { value: "orange", swatch: "bg-orange-500" },
  { value: "rose", swatch: "bg-rose-500" },
  { value: "teal", swatch: "bg-teal-600" },
];

function OptionButton({
  active,
  onClick,
  children,
  label,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
  label: string;
}) {
  return (
    <Button
      type="button"
      variant={active ? "default" : "outline"}
      className="h-auto min-h-14 justify-between gap-3 px-4 py-3 text-left text-base"
      onClick={onClick}
      aria-pressed={active}
      aria-label={label}
    >
      <span className="flex-1">{children}</span>
      {active && <Check className="h-5 w-5 shrink-0" />}
    </Button>
  );
}

export function AccessibilityControls({ compact = false }: { compact?: boolean }) {
  const { language, setLanguage, t } = useLanguage();
  const {
    textSize,
    setTextSize,
    fontFamily,
    setFontFamily,
    lineSpacing,
    setLineSpacing,
    accentColor,
    setAccentColor,
    resetAccessibility,
  } = useAccessibility();
  const { theme, setTheme } = useTheme();
  const [, setLocation] = useLocation();

  const languages: { value: Language; label: string }[] = [
    { value: "en", label: t("language.english") },
    { value: "te", label: t("language.telugu") },
    { value: "hi", label: t("language.hindi") },
  ];

  return (
    <div className="space-y-7">
      <section className="space-y-3">
        <div className="flex items-center gap-2">
          <Languages className="h-6 w-6 text-primary" />
          <h3 className="text-xl font-semibold">{t("settings.language")}</h3>
        </div>
        <div className="grid gap-2 sm:grid-cols-3">
          {languages.map((option) => (
            <OptionButton
              key={option.value}
              active={language === option.value}
              onClick={() => setLanguage(option.value)}
              label={option.label}
            >
              {option.label}
            </OptionButton>
          ))}
        </div>
      </section>

      <section className="space-y-3">
        <div className="flex items-center gap-2">
          <Type className="h-6 w-6 text-primary" />
          <h3 className="text-xl font-semibold">{t("settings.textSize")}</h3>
        </div>
        <div className="grid gap-2 sm:grid-cols-2">
          {TEXT_SIZE_OPTIONS.map((option) => (
            <OptionButton
              key={option.value}
              active={textSize === option.value}
              onClick={() => setTextSize(option.value)}
              label={t(`settings.textSizes.${option.value}`)}
            >
              <span className="flex items-baseline gap-3">
                <span style={{ fontSize: option.sample }} className="font-bold">
                  Aa
                </span>
                <span>{t(`settings.textSizes.${option.value}`)}</span>
              </span>
            </OptionButton>
          ))}
        </div>
      </section>

      <section className="space-y-3">
        <div className="flex items-center gap-2">
          <Type className="h-6 w-6 text-primary" />
          <h3 className="text-xl font-semibold">{t("settings.fontStyle")}</h3>
        </div>
        <div className="grid gap-2 sm:grid-cols-2">
          {FONT_OPTIONS.map((option) => (
            <OptionButton
              key={option.value}
              active={fontFamily === option.value}
              onClick={() => setFontFamily(option.value)}
              label={t(`settings.fonts.${option.value}`)}
            >
              <span style={{ fontFamily: option.family }} className="text-lg">
                {t(`settings.fonts.${option.value}`)}
              </span>
            </OptionButton>
          ))}
        </div>
      </section>

      <section className="space-y-3">
        <div className="flex items-center gap-2">
          <Type className="h-6 w-6 text-primary" />
          <h3 className="text-xl font-semibold">{t("settings.lineSpacing")}</h3>
        </div>
        <div className="grid gap-2 sm:grid-cols-3">
          {SPACING_OPTIONS.map((option) => (
            <OptionButton
              key={option.value}
              active={lineSpacing === option.value}
              onClick={() => setLineSpacing(option.value)}
              label={t(`settings.spacing.${option.value}`)}
            >
              <span style={{ lineHeight: option.lineHeight }}>
                {t(`settings.spacing.${option.value}`)}
              </span>
            </OptionButton>
          ))}
        </div>
      </section>

      <section className="space-y-3">
        <div className="flex items-center gap-2">
          <Palette className="h-6 w-6 text-primary" />
          <h3 className="text-xl font-semibold">{t("settings.accentColor")}</h3>
        </div>
        <div className="grid gap-2 sm:grid-cols-3">
          {ACCENT_OPTIONS.map((option) => (
            <OptionButton
              key={option.value}
              active={accentColor === option.value}
              onClick={() => setAccentColor(option.value)}
              label={t(`settings.accentColors.${option.value}`)}
            >
              <span className="flex items-center gap-3">
                <span
                  className={`h-6 w-6 rounded-full border border-black/10 ${option.swatch}`}
                />
                <span>{t(`settings.accentColors.${option.value}`)}</span>
              </span>
            </OptionButton>
          ))}
        </div>
      </section>

      <section className="space-y-3">
        <div className="flex items-center gap-2">
          <Palette className="h-6 w-6 text-primary" />
          <h3 className="text-xl font-semibold">{t("settings.theme")}</h3>
        </div>
        <div className="grid gap-2 sm:grid-cols-2">
          {THEME_OPTIONS.map((option) => (
            <OptionButton
              key={option.value}
              active={theme === option.value}
              onClick={() => setTheme(option.value)}
              label={t(`settings.themes.${option.value}`)}
            >
              <span className="flex items-center gap-3">
                <span className={`h-6 w-6 rounded-full border-2 ${option.swatch}`} />
                <span>{t(`settings.themes.${option.value}`)}</span>
              </span>
            </OptionButton>
          ))}
        </div>
      </section>

      {!compact && (
        <Card className="p-5">
          <p className="mb-2 text-lg font-semibold">{t("settings.preview")}</p>
          <p className="text-lg leading-relaxed text-muted-foreground">
            {t("settings.previewText")}
          </p>
        </Card>
      )}

      <div className="flex flex-col gap-2 sm:flex-row">
        <Button
          type="button"
          variant="outline"
          size="lg"
          className="flex-1 text-lg"
          onClick={resetAccessibility}
        >
          <RotateCcw className="mr-2 h-5 w-5" />
          {t("settings.resetText")}
        </Button>
        {compact && (
          <Button
            type="button"
            size="lg"
            className="flex-1 text-lg"
            onClick={() => setLocation("/settings")}
          >
            {t("settings.openFull")}
          </Button>
        )}
      </div>
    </div>
  );
}
