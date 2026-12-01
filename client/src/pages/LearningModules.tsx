import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import {
  ArrowLeft,
  Sparkles,
  Loader2,
  Trophy,
  Trash2,
  ChevronRight,
  Flame,
  Calendar,
  BookOpen,
  BookMarked,
  Target,
  ListChecks,
} from "lucide-react";
import { SiWhatsapp, SiYoutube, SiGmail, SiFacebook, SiGooglechrome } from "react-icons/si";
import { useLocation } from "wouter";
import { useLanguage } from "@/contexts/LanguageContext";
import { LanguageSelector } from "@/components/LanguageSelector";
import { ThemeToggle } from "@/components/ThemeToggle";
import { SettingsButton } from "@/components/SettingsButton";
import { useAuth } from "@/contexts/AuthContext";
import whatsappImage from "@assets/generated_images/whatsapp_messaging_tutorial_illustration.png";
import youtubeImage from "@assets/generated_images/youtube_video_platform_tutorial_illustration.png";
import emailImage from "@assets/generated_images/email_inbox_tutorial_illustration.png";
import facebookImage from "@assets/generated_images/facebook_social_media_tutorial_illustration.png";
import chromeImage from "@assets/generated_images/chrome_browser_web_tutorial_illustration.png";

type SavedAiTutorial = {
  id: string;
  topic: string;
  intro: string;
  steps: { title: string; description: string }[];
  quiz: unknown[];
  score: number | null;
  total: number | null;
  createdAt: string;
  completedAt: string | null;
};

type ScoreComponent = { percent: number; points: number; max: number };

type LearningScore = {
  today: number;
  daily: number;
  overall: number;
  streak: number;
  totalCourses: number;
  completedCourses: number;
  alreadyRead: number;
  quizAverage: number;
  currentCourse: {
    id: string;
    title: string;
    source: "ai" | "builtin";
    completedSteps: number;
    totalSteps: number;
    percent: number;
  } | null;
  dailyTasksCompleted: number;
  dailyTasksGoal: number;
  components: {
    completion: ScoreComponent;
    current: ScoreComponent;
    reading: ScoreComponent;
    daily: ScoreComponent;
  };
  score: { points: number; max: number; percent: number };
};

export default function LearningModules() {
  const [, setLocation] = useLocation();
  const { t, language } = useLanguage();
  const { isAuthenticated } = useAuth();
  const [topic, setTopic] = useState("");
  const [generating, setGenerating] = useState(false);
  const [genError, setGenError] = useState<string | null>(null);
  const [saved, setSaved] = useState<SavedAiTutorial[]>([]);
  const [score, setScore] = useState<LearningScore | null>(null);

  useEffect(() => {
    if (isAuthenticated) {
      void loadSaved();
      void loadScore();
    }
  }, [isAuthenticated]);

  async function loadSaved() {
    try {
      const res = await fetch("/api/tutorials/ai", { credentials: "include" });
      if (res.ok) {
        const data = await res.json();
        setSaved(Array.isArray(data) ? data : []);
      }
    } catch {
      setSaved([]);
    }
  }

  async function loadScore() {
    try {
      const res = await fetch("/api/learning/score", { credentials: "include" });
      if (res.ok) {
        const data = await res.json();
        setScore(data || null);
      }
    } catch {
      setScore(null);
    }
  }

  async function handleGenerate() {
    const clean = topic.trim();
    if (!clean || generating) return;
    setGenerating(true);
    setGenError(null);
    try {
      if (!isAuthenticated) {
        const res = await fetch("/api/tutorials/generate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ topic: clean, language }),
        });
        if (!res.ok) {
          setGenError(t("learning.generateError"));
          return;
        }
        const data = await res.json();
        const encoded = encodeURIComponent(JSON.stringify(data.tutorial));
        setLocation(`/tutorial/ai/preview?data=${encoded}`);
        return;
      }
      const res = await fetch("/api/tutorials/ai", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ topic: clean, language }),
      });
      if (!res.ok) {
        setGenError(t("learning.generateError"));
        return;
      }
      const data = await res.json();
      setLocation(`/tutorial/ai/${data.tutorial.id}`);
    } catch (err) {
      setGenError(t("learning.networkError"));
    } finally {
      setGenerating(false);
    }
  }

  async function handleDelete(id: string) {
    await fetch(`/api/tutorials/ai/${id}`, { method: "DELETE", credentials: "include" });
    setSaved((prev) => prev.filter((p) => p.id !== id));
  }

  const tutorials = [
    {
      icon: SiWhatsapp,
      title: t("learning.whatsapp"),
      description: t("learning.whatsappDesc"),
      lessons: 8,
      duration: `30 ${t("common.min")}`,
      color: "bg-green-100 dark:bg-green-900/20",
      iconColor: "text-green-600 dark:text-green-400",
      image: whatsappImage,
      route: "whatsapp",
    },
    {
      icon: SiYoutube,
      title: t("learning.youtube"),
      description: t("learning.youtubeDesc"),
      lessons: 6,
      duration: `25 ${t("common.min")}`,
      color: "bg-red-100 dark:bg-red-900/20",
      iconColor: "text-red-600 dark:text-red-400",
      image: youtubeImage,
      route: "youtube",
    },
    {
      icon: SiGmail,
      title: t("learning.email"),
      description: t("learning.emailDesc"),
      lessons: 7,
      duration: `35 ${t("common.min")}`,
      color: "bg-blue-100 dark:bg-blue-900/20",
      iconColor: "text-blue-600 dark:text-blue-400",
      image: emailImage,
      route: "email",
    },
    {
      icon: SiFacebook,
      title: t("learning.facebook"),
      description: t("learning.facebookDesc"),
      lessons: 7,
      duration: `35 ${t("common.min")}`,
      color: "bg-indigo-100 dark:bg-indigo-900/20",
      iconColor: "text-indigo-600 dark:text-indigo-400",
      image: facebookImage,
      route: "facebook",
    },
    {
      icon: SiGooglechrome,
      title: t("learning.chrome"),
      description: t("learning.chromeDesc"),
      lessons: 8,
      duration: `40 ${t("common.min")}`,
      color: "bg-yellow-100 dark:bg-yellow-900/20",
      iconColor: "text-yellow-600 dark:text-yellow-400",
      image: chromeImage,
      route: "chrome",
    },
  ];

  const scoreRadius = 70;
  const scoreCircumference = 2 * Math.PI * scoreRadius;
  const scorePercent = Math.min(100, Math.max(0, score?.score.percent ?? 0));
  const scoreOffset = scoreCircumference * (1 - scorePercent / 100);
  const courseDone = score?.completedCourses ?? 0;
  const courseTotal = score?.totalCourses ?? 0;
  const currentCourse = score?.currentCourse;
  const dailyDone = score?.dailyTasksCompleted ?? 0;
  const dailyGoal = score?.dailyTasksGoal ?? 1;

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-40 bg-background/95 backdrop-blur border-b">
        <div className="container mx-auto px-6 py-4 flex items-center justify-between">
          <Button
            variant="ghost"
            size="lg"
            className="text-lg"
            onClick={() => setLocation(isAuthenticated ? "/dashboard" : "/guest")}
            data-testid="button-back">
            <ArrowLeft className="mr-2 h-5 w-5" />
            {t("nav.back")}
          </Button>
          <div className="flex items-center gap-4">
            <LanguageSelector />
            <ThemeToggle />
            <SettingsButton />
          </div>
        </div>
      </header>

      <div className="container mx-auto px-6 py-12">
        <div className="max-w-6xl mx-auto">
          <div className="mb-12">
            <h1 className="text-5xl font-bold mb-4">{t("learning.basicCourses")}</h1>
            <p className="text-2xl text-muted-foreground">{t("learning.subtitle")}</p>
          </div>

          <Card className="mb-10 p-6 border-2 border-primary/40 bg-gradient-to-br from-primary/5 to-indigo-500/5">
            <div className="flex items-center gap-3 mb-3">
              <Sparkles className="h-7 w-7 text-primary" />
              <h2 className="text-2xl font-bold">{t("learning.generateTitle")}</h2>
            </div>
            <p className="text-lg text-muted-foreground mb-4">
              {t("learning.generateDesc")}
            </p>
            <div className="flex flex-col sm:flex-row gap-3">
              <Input
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") handleGenerate();
                }}
                placeholder={t("learning.topicPlaceholder")}
                className="text-lg py-3"
                disabled={generating}
                data-testid="input-ai-topic"
              />
              <Button size="lg" className="text-lg px-6" onClick={handleGenerate} disabled={generating || !topic.trim()}>
                {generating ? (
                  <>
                    <Loader2 className="mr-2 h-5 w-5 animate-spin" /> {t("learning.creating")}
                  </>
                ) : (
                  <>
                    <Sparkles className="mr-2 h-5 w-5" /> {t("learning.generate")}
                  </>
                )}
              </Button>
            </div>
            {genError && <p className="text-red-600 mt-2">{genError}</p>}
          </Card>

          {isAuthenticated && score && (
            <div className="mb-10 space-y-4" data-testid="strip-learning-score">
              <Card className="p-6 border-2 border-primary/30 bg-gradient-to-br from-primary/10 via-background to-secondary/5">
                <div className="flex flex-col lg:flex-row items-center gap-8">
                  <div className="relative shrink-0">
                    <svg
                      width="180"
                      height="180"
                      viewBox="0 0 180 180"
                      className="-rotate-90"
                      role="img"
                      aria-label={t("learning.pointsLabel", {
                        points: score.score.points,
                        max: score.score.max,
                      })}
                    >
                      <circle
                        cx="90"
                        cy="90"
                        r={scoreRadius}
                        fill="none"
                        stroke="hsl(var(--muted))"
                        strokeWidth="16"
                      />
                      <circle
                        cx="90"
                        cy="90"
                        r={scoreRadius}
                        fill="none"
                        stroke="hsl(var(--primary))"
                        strokeWidth="16"
                        strokeLinecap="round"
                        strokeDasharray={scoreCircumference}
                        strokeDashoffset={scoreOffset}
                        className="transition-all duration-700 ease-out"
                      />
                    </svg>
                    <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                      <span className="text-4xl font-bold">
                        {score.score.points}/{score.score.max}
                      </span>
                      <span className="text-2xl font-semibold text-primary">
                        {t("learning.percentLabel", { percent: score.score.percent })}
                      </span>
                      <span className="text-sm text-muted-foreground">
                        {t("learning.points")}
                      </span>
                    </div>
                  </div>

                  <div className="flex-1 text-center lg:text-left">
                    <h2 className="text-3xl font-bold mb-2">{t("learning.scoreTitle")}</h2>
                    <p className="text-lg text-muted-foreground mb-4">
                      {t("learning.scoreDesc")}
                    </p>
                    <div className="flex flex-wrap justify-center lg:justify-start gap-2">
                      <Badge variant="secondary" className="text-base px-3 py-2">
                        <Trophy className="mr-2 h-4 w-4 text-yellow-600" />
                        {t("learning.overall")}: {score.overall}
                      </Badge>
                      <Badge variant="secondary" className="text-base px-3 py-2">
                        <Flame className="mr-2 h-4 w-4 text-orange-500" />
                        {t("learning.streak")}: {score.streak}
                      </Badge>
                      <Badge variant="secondary" className="text-base px-3 py-2">
                        <Calendar className="mr-2 h-4 w-4 text-secondary" />
                        {t("learning.thisWeek")}: {score.daily}
                      </Badge>
                      <Badge variant="secondary" className="text-base px-3 py-2">
                        <Sparkles className="mr-2 h-4 w-4 text-primary" />
                        {t("learning.today")}: {score.today}
                      </Badge>
                    </div>
                    <p className="mt-4 text-base font-medium text-primary">
                      {t("learning.keepGoing")}
                    </p>
                  </div>
                </div>
              </Card>

              <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
                <Card className="p-5">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <BookOpen className="h-5 w-5 text-primary" />
                      <span className="text-base font-medium">
                        {t("learning.courseCompletion")}
                      </span>
                    </div>
                    <Badge variant="outline" className="whitespace-nowrap">
                      {t("learning.pointsLabel", {
                        points: score.components.completion.points,
                        max: score.components.completion.max,
                      })}
                    </Badge>
                  </div>
                  <p className="mt-3 text-3xl font-bold">
                    {courseDone}/{courseTotal}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {t("learning.coursesProgress", { done: courseDone, total: courseTotal })}
                  </p>
                  <Progress value={score.components.completion.percent} className="mt-3 h-3" />
                  <p className="mt-1 text-sm text-muted-foreground">
                    {t("learning.percentLabel", {
                      percent: score.components.completion.percent,
                    })}
                  </p>
                </Card>

                <Card className="p-5">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <Target className="h-5 w-5 text-primary" />
                      <span className="text-base font-medium">
                        {t("learning.currentCourse")}
                      </span>
                    </div>
                    <Badge variant="outline" className="whitespace-nowrap">
                      {t("learning.pointsLabel", {
                        points: score.components.current.points,
                        max: score.components.current.max,
                      })}
                    </Badge>
                  </div>
                  <p className="mt-3 text-xl font-bold line-clamp-2">
                    {currentCourse ? currentCourse.title : t("learning.noCurrent")}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {currentCourse
                      ? currentCourse.totalSteps > 0
                        ? t("learning.stepsProgress", {
                            done: currentCourse.completedSteps,
                            total: currentCourse.totalSteps,
                          })
                        : t("learning.startCourse")
                      : t("learning.startCourse")}
                  </p>
                  <Progress value={score.components.current.percent} className="mt-3 h-3" />
                  <p className="mt-1 text-sm text-muted-foreground">
                    {t("learning.percentLabel", {
                      percent: score.components.current.percent,
                    })}
                  </p>
                </Card>

                <Card className="p-5">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <BookMarked className="h-5 w-5 text-primary" />
                      <span className="text-base font-medium">
                        {t("learning.alreadyRead")}
                      </span>
                    </div>
                    <Badge variant="outline" className="whitespace-nowrap">
                      {t("learning.pointsLabel", {
                        points: score.components.reading.points,
                        max: score.components.reading.max,
                      })}
                    </Badge>
                  </div>
                  <p className="mt-3 text-3xl font-bold">{score.alreadyRead}</p>
                  <p className="text-sm text-muted-foreground">
                    {t("learning.quizAverage")}: {score.quizAverage}%
                  </p>
                  <Progress value={score.components.reading.percent} className="mt-3 h-3" />
                  <p className="mt-1 text-sm text-muted-foreground">
                    {t("learning.percentLabel", {
                      percent: score.components.reading.percent,
                    })}
                  </p>
                </Card>

                <Card className="p-5">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <ListChecks className="h-5 w-5 text-primary" />
                      <span className="text-base font-medium">{t("learning.dailyTasks")}</span>
                    </div>
                    <Badge variant="outline" className="whitespace-nowrap">
                      {t("learning.pointsLabel", {
                        points: score.components.daily.points,
                        max: score.components.daily.max,
                      })}
                    </Badge>
                  </div>
                  <p className="mt-3 text-3xl font-bold">
                    {dailyDone}/{dailyGoal}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {t("learning.todayTasks", { done: dailyDone, total: dailyGoal })}
                  </p>
                  <Progress value={score.components.daily.percent} className="mt-3 h-3" />
                  <p className="mt-1 text-sm text-muted-foreground">
                    {t("learning.percentLabel", {
                      percent: score.components.daily.percent,
                    })}
                  </p>
                </Card>
              </div>
            </div>
          )}

          {isAuthenticated && saved.length > 0 && (
            <div className="mb-10">
              <h2 className="text-3xl font-bold mb-4 flex items-center gap-2">
                <Sparkles className="h-7 w-7 text-primary" /> {t("learning.yourTutorials")}
              </h2>
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                {saved.map((s) => (
                  <Card
                    key={s.id}
                    className="p-5 hover-elevate cursor-pointer"
                    onClick={() => setLocation(`/tutorial/ai/${s.id}`)}
                    data-testid={`card-saved-tutorial-${s.id}`}
                  >
                    <div className="flex items-start justify-between mb-2">
                      <h3 className="text-xl font-semibold flex-1">{s.topic}</h3>
                      {s.score != null && s.total != null && s.total > 0 && (
                        <Badge className="ml-2 bg-yellow-500 text-white">
                          <Trophy className="h-3 w-3 mr-1" />
                          {s.score}/{s.total}
                        </Badge>
                      )}
                    </div>
                    <p className="text-sm text-muted-foreground line-clamp-3 mb-3">{s.intro}</p>
                    <div className="flex items-center justify-between">
                      <div className="text-xs text-muted-foreground">
                        {t("learning.steps", { count: s.steps.length })}
                        {Array.isArray(s.quiz) && s.quiz.length > 0
                          ? ` · ${t("learning.quiz", { count: s.quiz.length })}`
                          : ""}
                      </div>
                      <div className="flex gap-1">
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDelete(s.id);
                          }}
                          aria-label={t("common.delete")}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                        <ChevronRight className="h-5 w-5 self-center text-muted-foreground" />
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            </div>
          )}

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {tutorials.map((tutorial, index) => {
              const Icon = tutorial.icon;
              return (
                <Card
                  key={index}
                  className="hover-elevate active-elevate-2 cursor-pointer overflow-hidden flex flex-col"
                  onClick={() => setLocation(`/tutorial/${tutorial.route}`)}
                  data-testid={`card-tutorial-${index}`}
                >
                  <div className="h-48 overflow-hidden bg-muted flex items-center justify-center">
                    <img
                      src={tutorial.image}
                      alt={tutorial.title}
                      className="w-full h-full object-cover"
                      data-testid={`image-tutorial-${index}`}
                    />
                  </div>
                  <CardHeader className="pb-3">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-3 flex-1">
                        <Icon className={`${tutorial.iconColor} h-10 w-10 flex-shrink-0`} />
                        <CardTitle className="text-2xl">{tutorial.title}</CardTitle>
                      </div>
                      <Badge variant="secondary" className="text-base whitespace-nowrap">
                        {tutorial.lessons} {t("learning.lessons")}
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent className="flex flex-col flex-1 pb-6">
                    <CardDescription className="text-lg mb-4 flex-1">
                      {tutorial.description}
                    </CardDescription>
                    <div className="flex items-center justify-between mb-6">
                      <p className="text-muted-foreground font-medium">{tutorial.duration}</p>
                    </div>
                    <Button
                      size="lg"
                      className="w-full h-12 text-lg"
                      data-testid={`button-start-${index}`}
                    >
                      {t("learning.startCourse")}
                    </Button>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
