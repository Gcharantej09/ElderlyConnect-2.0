import { useState } from "react";
import { Accessibility } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { useLanguage } from "@/contexts/LanguageContext";
import { AccessibilityControls } from "@/components/AccessibilityControls";

export function AccessibilitySettings() {
  const [open, setOpen] = useState(false);
  const { t } = useLanguage();

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button
          size="lg"
          className="fixed bottom-6 left-6 z-50 h-16 min-w-16 rounded-full px-4 shadow-lg"
          data-testid="button-accessibility"
          aria-label={t("settings.open")}
          title={t("settings.open")}
        >
          <Accessibility className="mr-2 h-7 w-7" />
          <span className="text-xl font-bold">Aa</span>
        </Button>
      </DialogTrigger>
      <DialogContent className="max-h-[88vh] max-w-2xl overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-2xl">{t("settings.title")}</DialogTitle>
          <DialogDescription className="text-lg">
            {t("settings.subtitle")}
          </DialogDescription>
        </DialogHeader>
        <AccessibilityControls compact />
      </DialogContent>
    </Dialog>
  );
}
