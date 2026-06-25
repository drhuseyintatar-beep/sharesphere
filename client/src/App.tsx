// ShareSphere — Main App Router
// Design: Deep Space Gradient + Glassmorphism + Space Grotesk
import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import { Route, Switch, useLocation } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import { AppProvider, useApp } from "./contexts/AppContext";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import Gallery from "./pages/Gallery";
import Chat from "./pages/Chat";
import QRPage from "./pages/QRPage";
import AIPage from "./pages/AIPage";
import Settings from "./pages/Settings";
import { useEffect } from "react";

// Auth guard: redirect to login if not authenticated
function AuthGuard({ children }: { children: React.ReactNode }) {
  const { isLoggedIn, isLoading } = useApp();
  const [, setLocation] = useLocation();

  useEffect(() => {
    // After loading completes, redirect to login if not logged in
    // NOTE: setLocation intentionally excluded from deps to avoid wouter instability
    if (!isLoading && !isLoggedIn) {
      setLocation('/');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isLoading, isLoggedIn]);

  // Show spinner only while Firebase is initializing (max 3s)
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: 'linear-gradient(135deg, oklch(0.10 0.025 265) 0%, oklch(0.08 0.03 280) 50%, oklch(0.10 0.02 255) 100%)' }}>
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-2 border-[oklch(0.65_0.22_230/0.4)] border-t-[oklch(0.65_0.22_230)] rounded-full animate-spin" />
          <p className="text-white/50 text-sm" style={{ fontFamily: 'Space Grotesk' }}>Firebase'e bağlanıyor...</p>
        </div>
      </div>
    );
  }

  // Not logged in → redirect handled by useEffect above
  if (!isLoggedIn) return null;

  return <>{children}</>;
}

function Router() {
  return (
    <Switch>
      <Route path="/" component={Login} />
      <Route path="/dashboard">
        <AuthGuard><Dashboard /></AuthGuard>
      </Route>
      <Route path="/gallery">
        <AuthGuard><Gallery /></AuthGuard>
      </Route>
      <Route path="/chat">
        <AuthGuard><Chat /></AuthGuard>
      </Route>
      <Route path="/qr">
        <AuthGuard><QRPage /></AuthGuard>
      </Route>
      <Route path="/ai">
        <AuthGuard><AIPage /></AuthGuard>
      </Route>
      <Route path="/settings">
        <AuthGuard><Settings /></AuthGuard>
      </Route>
      <Route path="/404" component={NotFound} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider defaultTheme="dark">
        <AppProvider>
          <TooltipProvider>
            <Toaster
              position="top-center"
              toastOptions={{
                style: {
                  background: 'oklch(0.14 0.02 265 / 0.95)',
                  border: '1px solid oklch(1 0 0 / 0.12)',
                  color: 'oklch(0.95 0.005 220)',
                  backdropFilter: 'blur(20px)',
                  fontFamily: 'Space Grotesk, sans-serif',
                },
              }}
            />
            <Router />
          </TooltipProvider>
        </AppProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
