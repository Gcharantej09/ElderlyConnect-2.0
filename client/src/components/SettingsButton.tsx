import { useState } from "react";
import { Settings } from "lucide-react";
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

export function SettingsButton() {
  const [open, setOpen] = useState(false);
  const { t } = useLanguage();

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button
          variant="outline"
          size="lg"
          className="h-12 gap-2 px-4 text-lg"
          data-testid="button-settings"
          aria-label={t("settings.open")}
          title={t("settings.open")}
        >
          <Settings className="h-6 w-6" />
          <span className="hidden sm:inline">{t("settings.title")}</span>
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
