import { ArrowLeft, Sparkles } from "lucide-react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { AccessibilityControls } from "@/components/AccessibilityControls";
import { LanguageSelector } from "@/components/LanguageSelector";
import { ThemeToggle } from "@/components/ThemeToggle";
import { SettingsButton } from "@/components/SettingsButton";
import { useAuth } from "@/contexts/AuthContext";
import { useLanguage } from "@/contexts/LanguageContext";

export default function SettingsPage() {
  const [, setLocation] = useLocation();
  const { isAuthenticated } = useAuth();
  const { t } = useLanguage();

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-40 border-b bg-background/95 backdrop-blur">
        <div className="container mx-auto flex max-w-5xl items-center justify-between gap-4 px-6 py-4">
          <Button
            variant="ghost"
            size="lg"
            className="text-lg"
            onClick={() => setLocation(isAuthenticated ? "/dashboard" : "/")}
          >
            <ArrowLeft className="mr-2 h-5 w-5" />
            {t("nav.back")}
          </Button>
          <h1 className="text-2xl font-bold sm:text-3xl">{t("settings.title")}</h1>
          <div className="flex items-center gap-2">
            <LanguageSelector />
            <ThemeToggle />
            <SettingsButton />
          </div>
        </div>
      </header>

      <main className="container mx-auto max-w-4xl space-y-6 px-6 py-8">
        <Card className="border-2 p-6">
          <div className="mb-6 flex items-start gap-4">
            <div className="rounded-full bg-primary/10 p-3 text-primary">
              <Sparkles className="h-8 w-8" />
            </div>
            <div>
              <h2 className="text-2xl font-bold">{t("settings.subtitle")}</h2>
              <p className="text-lg text-muted-foreground">{t("settings.savedNote")}</p>
            </div>
          </div>
          <AccessibilityControls />
        </Card>
      </main>
    </div>
  );
}
