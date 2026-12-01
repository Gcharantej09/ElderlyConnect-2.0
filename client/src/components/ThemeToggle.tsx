import { Coffee, Contrast, Moon, Sun } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useTheme } from "./ThemeProvider";
import { useLanguage } from "@/contexts/LanguageContext";

const ICONS = {
  light: Sun,
  dark: Moon,
  "high-contrast": Contrast,
  warm: Coffee,
};

export function ThemeToggle() {
  const { theme, toggleTheme } = useTheme();
  const { t } = useLanguage();
  const Icon = ICONS[theme];

  return (
    <Button
      variant="ghost"
      size="icon"
      onClick={toggleTheme}
      data-testid="button-theme-toggle"
      className="rounded-lg"
      title={t(`settings.themes.${theme}`)}
      aria-label={t(`settings.themes.${theme}`)}
    >
      <Icon className="h-6 w-6" />
      <span className="sr-only">{t(`settings.themes.${theme}`)}</span>
    </Button>
  );
}
