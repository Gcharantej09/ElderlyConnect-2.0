import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { AlertCircle, Home } from "lucide-react";
import { useLocation } from "wouter";
import { useLanguage } from "@/contexts/LanguageContext";

export default function NotFound() {
  const [, setLocation] = useLocation();
  const { t } = useLanguage();
  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-background">
      <Card className="w-full max-w-md mx-4">
        <CardContent className="pt-6">
          <div className="flex mb-4 gap-2">
            <AlertCircle className="h-8 w-8 text-red-500" />
            <h1 className="text-2xl font-bold">{t("notFound.title")}</h1>
          </div>

          <p className="mt-4 text-base text-muted-foreground">{t("notFound.desc")}</p>

          <Button size="lg" className="mt-6" onClick={() => setLocation("/")}>
            <Home className="mr-2 h-5 w-5" />
            {t("notFound.home")}
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
