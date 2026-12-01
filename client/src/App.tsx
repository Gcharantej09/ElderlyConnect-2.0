import { Component, type ComponentType, type ReactNode } from "react";
import { Switch, Route, Redirect, useLocation } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ThemeProvider } from "@/components/ThemeProvider";
import { LanguageProvider } from "@/contexts/LanguageContext";
import { AccessibilityProvider } from "@/contexts/AccessibilityContext";
import { AuthProvider, useAuth } from "@/contexts/AuthContext";
import { SOSButton } from "@/components/SOSButton";
import { CursorGlow } from "@/components/CursorGlow";
import VoiceAssistant from "@/components/VoiceAssistant";
import NotFound from "@/pages/not-found";
import LandingPage from "@/pages/LandingPage";
import AuthPage from "@/pages/AuthPage";
import GuestMode from "@/pages/GuestMode";
import AITutorBot from "@/pages/AITutorBot";
import ConversationHistory from "@/pages/ConversationHistory";
import SmartWatchHealth from "@/pages/SmartWatchHealth";
import LearningModules from "@/pages/LearningModules";
import PrivacyEducation from "@/pages/PrivacyEducation";
import Dashboard from "@/pages/Dashboard";
import TutorialViewer from "@/pages/TutorialViewer";
import AITutorialSession from "@/pages/AITutorialSession";
import CustomReminders from "@/pages/CustomReminders";
import HealthPage from "@/pages/HealthPage";
import SettingsPage from "@/pages/SettingsPage";
import { Loader2, AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";

class ErrorBoundary extends Component<{ children: ReactNode }, { hasError: boolean; error: Error | null }> {
  constructor(props: { children: ReactNode }) {
    super(props);
    this.state = { hasError: false, error: null };
  }
  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error };
  }
  componentDidCatch(error: Error, info: React.ErrorInfo) {
    console.error("App crashed:", error, info);
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center p-8 bg-background">
          <div className="max-w-md text-center space-y-4">
            <AlertTriangle className="h-16 w-16 mx-auto text-destructive" />
            <h1 className="text-2xl font-bold">Something went wrong</h1>
            <p className="text-muted-foreground">An unexpected error occurred. Please try refreshing the page.</p>
            <Button onClick={() => window.location.reload()}>Refresh Page</Button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

function ProtectedRoute({ component: Component }: { component: ComponentType }) {
  const { isAuthenticated, isLoading } = useAuth();
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
      </div>
    );
  }
  if (!isAuthenticated) return <Redirect to="/auth" />;
  return <Component />;
}

function PublicOnlyRoute({ component: Component }: { component: ComponentType }) {
  const { isAuthenticated, isLoading } = useAuth();
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
      </div>
    );
  }
  if (isAuthenticated) return <Redirect to="/dashboard" />;
  return <Component />;
}

function Router() {
  const [location] = useLocation();
  return (
    <div key={location} className="page-transition">
      <Switch>
        <Route path="/" component={LandingPage} />
        <Route path="/auth">{() => <PublicOnlyRoute component={AuthPage} />}</Route>
        <Route path="/guest" component={GuestMode} />
        <Route path="/ai-tutor" component={AITutorBot} />
        <Route path="/conversation-history" component={ConversationHistory} />
        <Route path="/smartwatch" component={SmartWatchHealth} />
        <Route path="/learning" component={LearningModules} />
        <Route path="/tutorial/:app" component={TutorialViewer} />
        <Route path="/tutorial/ai/:id">{() => <ProtectedRoute component={AITutorialSession} />}</Route>
        <Route path="/privacy" component={PrivacyEducation} />
        <Route path="/dashboard">{() => <ProtectedRoute component={Dashboard} />}</Route>
        <Route path="/reminders">{() => <ProtectedRoute component={CustomReminders} />}</Route>
        <Route path="/health">{() => <ProtectedRoute component={HealthPage} />}</Route>
        <Route path="/settings" component={SettingsPage} />
        <Route component={NotFound} />
      </Switch>
    </div>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <QueryClientProvider client={queryClient}>
        <ThemeProvider>
          <LanguageProvider>
            <AccessibilityProvider>
              <AuthProvider>
                <TooltipProvider>
                  <Toaster />
                  <Router />
                  <SOSButton />
                  <CursorGlow />
                  <VoiceAssistant />
                </TooltipProvider>
              </AuthProvider>
            </AccessibilityProvider>
          </LanguageProvider>
        </ThemeProvider>
      </QueryClientProvider>
    </ErrorBoundary>
  );
}

export default App;
