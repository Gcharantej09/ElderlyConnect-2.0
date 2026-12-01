import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Mic, MicOff, Volume2, X, Loader2, LogIn } from "lucide-react";
import { useLocation } from "wouter";
import { useAuth } from "@/contexts/AuthContext";
import { useLanguage } from "@/contexts/LanguageContext";
import { useListenOnce, useSpeak } from "@/lib/speech";
import { cn } from "@/lib/utils";

type IntentName =
  | "add_reminder"
  | "add_medication"
  | "add_alarm"
  | "set_timer"
  | "add_water"
  | "log_water"
  | "delete_reminder"
  | "read_health"
  | "read_steps"
  | "read_progress"
  | "mark_step_complete"
  | "take_quiz"
  | "open_tutorial"
  | "open_dashboard"
  | "open_smartwatch"
  | "open_learning"
  | "open_ai_tutor"
  | "open_privacy"
  | "open_history"
  | "greet"
  | "help"
  | "stop"
  | "unknown";

type IntentResult = {
  intent: IntentName;
  title: string;
  params: {
    text?: string;
    time?: string;
    duration?: string;
    topic?: string;
    app?: string;
    step?: string | number;
    which?: string;
  };
  reply: string;
};

const APP_TO_ROUTE: Record<string, string> = {
  whatsapp: "whatsapp",
  youtube: "youtube",
  email: "email",
  facebook: "facebook",
  chrome: "chrome",
};

const ACTIONABLE_INTENTS = new Set<IntentName>([
  "add_reminder",
  "add_medication",
  "add_alarm",
  "set_timer",
  "add_water",
  "log_water",
  "delete_reminder",
  "mark_step_complete",
  "read_progress",
  "read_health",
  "read_steps",
]);

export default function VoiceAssistant() {
  const [, setLocation] = useLocation();
  const { isAuthenticated, isLoading } = useAuth();
  const { t, language } = useLanguage();
  const speak = useSpeak();
  const listen = useListenOnce();

  const [open, setOpen] = useState(false);
  const [listening, setListening] = useState(false);
  const [thinking, setThinking] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [reply, setReply] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const abortRef = useRef(false);

  useEffect(() => {
    if (open && isAuthenticated) {
      const greeting = t("voice.greeting");
      setReply(greeting);
      speak(greeting);
    }
  }, [open, isAuthenticated, speak, t]);

  async function handleListen() {
    if (listening) {
      abortRef.current = true;
      setListening(false);
      return;
    }
    abortRef.current = false;
    setError(null);
    setTranscript("");
    setReply(null);
    setListening(true);
    try {
      const text = await listen();
      if (abortRef.current) return;
      setListening(false);
      setTranscript(text);
      if (!text.trim()) {
        const m = t("voice.notHeard");
        setReply(m);
        speak(m);
        return;
      }
      await runIntent(text);
    } catch (err) {
      setListening(false);
      setError(err instanceof Error ? err.message : t("voice.voiceFailed"));
      speak(t("voice.wentWrong"));
    }
  }

  async function runIntent(text: string) {
    setThinking(true);
    try {
      const res = await fetch("/api/voice/intent", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ transcript: text, language }),
      });
      if (!res.ok) {
        const m = t("voice.trouble");
        setReply(m);
        speak(m);
        return;
      }
      const data = (await res.json()) as { intent: IntentResult };
      const intent = data.intent;
      setReply(intent.reply);
      speak(intent.reply);
      await handleIntent(intent);
    } catch (err) {
      console.error(err);
      const m = t("voice.wentWrong");
      setReply(m);
      speak(m);
    } finally {
      setThinking(false);
    }
  }

  async function handleIntent(intent: IntentResult) {
    if (ACTIONABLE_INTENTS.has(intent.intent)) {
      try {
        const res = await fetch("/api/voice/action", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify({ intent }),
        });
        if (res.ok) {
          const data = await res.json();
          if (intent.intent === "mark_step_complete" && data.ok) {
            const followUp = data.ok
              ? t("voice.stepMarked", {
                  step: data.stepIndex + 1,
                  total: data.tutorial?.steps?.length || "?",
                })
              : t("voice.allStepsDone");
            setReply(followUp);
            speak(followUp);
            return;
          }
          if (intent.intent === "read_progress" && data.ok) {
            const summary =
              data.progress && data.progress.length > 0
                ? t("voice.savedTutorials", { count: data.progress.length })
                : t("voice.noTutorials");
            setReply(summary);
            speak(summary);
            return;
          }
        }
      } catch (err) {
        console.error("voice action error", err);
      }
    }

    if (intent.intent === "open_tutorial") {
      const app = intent.params.app;
      if (app && APP_TO_ROUTE[app]) {
        setLocation(`/tutorial/${APP_TO_ROUTE[app]}`);
      } else if (intent.params.topic) {
        const topic = intent.params.topic;
        setReply(t("voice.creatingTutorial", { topic }));
        speak(t("voice.creatingTutorial", { topic }));
        const r = await fetch("/api/tutorials/ai", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify({ topic, language }),
        });
        if (r.ok) {
          const data = await r.json();
          setLocation(`/tutorial/ai/${data.tutorial.id}`);
        } else {
          setLocation("/learning");
        }
      } else {
        setLocation("/learning");
      }
      setOpen(false);
      return;
    }
    if (intent.intent === "open_dashboard") {
      setLocation(isAuthenticated ? "/dashboard" : "/auth");
      setOpen(false);
      return;
    }
    if (intent.intent === "open_smartwatch") {
      setLocation("/smartwatch");
      setOpen(false);
      return;
    }
    if (intent.intent === "open_learning") {
      setLocation("/learning");
      setOpen(false);
      return;
    }
    if (intent.intent === "open_ai_tutor") {
      setLocation("/ai-tutor");
      setOpen(false);
      return;
    }
    if (intent.intent === "open_privacy") {
      setLocation("/privacy");
      setOpen(false);
      return;
    }
    if (intent.intent === "open_history") {
      setLocation("/conversation-history");
      setOpen(false);
      return;
    }
    if (intent.intent === "read_health" || intent.intent === "read_steps") {
      setLocation("/smartwatch");
      setOpen(false);
      return;
    }
    if (intent.intent === "read_progress") {
      setLocation("/learning");
      setOpen(false);
      return;
    }
    if (intent.intent === "take_quiz") {
      const topic = intent.params.topic || t("voice.generalKnowledge");
      setReply(t("voice.startingQuiz", { topic }));
      speak(t("voice.startingQuiz", { topic }));
      const r = await fetch("/api/tutorials/ai", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ topic, language }),
      });
      if (r.ok) {
        const data = await r.json();
        setLocation(`/tutorial/ai/${data.tutorial.id}?quiz=1`);
      } else {
        setLocation("/learning");
      }
      setOpen(false);
      return;
    }
    if (intent.intent === "stop") {
      setOpen(false);
      return;
    }
  }

  if (isLoading) return null;

  if (!isAuthenticated) {
    return (
      <button
        type="button"
        onClick={() => setLocation("/auth")}
        data-testid="button-voice-signin"
        aria-label={t("voice.signIn")}
        className={cn(
          "fixed bottom-24 right-6 z-50 h-16 w-16 rounded-full shadow-xl flex items-center justify-center",
          "bg-gradient-to-br from-gray-500 to-gray-700 text-white",
          "hover:scale-105 active:scale-95 transition-transform",
        )}
      >
        <LogIn className="h-7 w-7" />
      </button>
    );
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        data-testid="button-voice-orb"
        aria-label={t("voice.open")}
        className={cn(
          "fixed bottom-24 right-6 z-50 h-16 w-16 rounded-full shadow-xl flex items-center justify-center",
          "bg-gradient-to-br from-blue-500 to-indigo-600 text-white",
          "hover:scale-105 active:scale-95 transition-transform",
          open && "ring-4 ring-blue-300/50",
        )}
      >
        {open ? <X className="h-7 w-7" /> : <Mic className="h-7 w-7" />}
      </button>

      {open && (
        <div
          data-testid="voice-assistant-panel"
          className="fixed bottom-44 right-6 z-50 w-[min(420px,90vw)] rounded-2xl border bg-background shadow-2xl p-5"
        >
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-xl font-semibold flex items-center gap-2">
              <Volume2 className="h-5 w-5" /> {t("voice.title")}
            </h3>
            <button
              type="button"
              aria-label={t("voice.close")}
              className="text-muted-foreground hover:text-foreground"
              onClick={() => setOpen(false)}
            >
              <X className="h-5 w-5" />
            </button>
          </div>
          <p className="text-sm text-muted-foreground mb-4">
            {t("voice.tryExamples")}
          </p>
          <div className="min-h-[80px] rounded-lg border bg-muted/40 p-3 mb-3 text-base">
            {transcript && (
              <p className="text-muted-foreground">
                <strong>{t("voice.you")}:</strong> {transcript}
              </p>
            )}
            {reply && (
              <p className="mt-2">
                <strong>{t("voice.assistant")}:</strong> {reply}
              </p>
            )}
            {!transcript && !reply && (
              <p className="text-muted-foreground">{t("voice.tapMic")}</p>
            )}
            {error && <p className="mt-2 text-red-600">{error}</p>}
          </div>
          <div className="flex gap-2">
            <Button
              size="lg"
              onClick={handleListen}
              disabled={thinking}
              className={cn("flex-1", listening && "bg-red-600 hover:bg-red-700")}
              data-testid="button-voice-listen"
            >
              {thinking ? (
                <>
                  <Loader2 className="mr-2 h-5 w-5 animate-spin" /> {t("voice.thinking")}
                </>
              ) : listening ? (
                <>
                  <MicOff className="mr-2 h-5 w-5" /> {t("voice.stop")}
                </>
              ) : (
                <>
                  <Mic className="mr-2 h-5 w-5" /> {t("voice.speak")}
                </>
              )}
            </Button>
            <Button size="lg" variant="outline" onClick={() => setOpen(false)}>
              {t("voice.close")}
            </Button>
          </div>
          <p className="mt-3 text-xs text-muted-foreground">
            {t("voice.tip")}
          </p>
        </div>
      )}
    </>
  );
}
