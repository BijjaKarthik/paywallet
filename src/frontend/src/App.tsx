import { Button } from "@/components/ui/button";
import { Toaster } from "@/components/ui/sonner";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Loader2, Shield, Wallet } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import type React from "react";
import BottomNav from "./components/BottomNav";
import SetupProfile from "./components/SetupProfile";
import { useInternetIdentity } from "./hooks/useInternetIdentity";
import { useGetCallerUserProfile } from "./hooks/useQueries";
import Contacts from "./pages/Contacts";
import Dashboard from "./pages/Dashboard";
import History from "./pages/History";
import Profile from "./pages/Profile";
import ScanPay from "./pages/ScanPay";

const queryClient = new QueryClient({
  defaultOptions: { queries: { staleTime: 1000 * 30, retry: 1 } },
});

type Tab = "home" | "history" | "scan" | "contacts" | "profile";

function AppInner() {
  const { identity, login, loginStatus, isInitializing } =
    useInternetIdentity();
  const isAuthenticated = !!identity;
  const [activeTab, setActiveTab] = useState<Tab>("home");

  const {
    data: profile,
    isLoading: profileLoading,
    isFetched,
  } = useGetCallerUserProfile();
  const showProfileSetup =
    isAuthenticated && !profileLoading && isFetched && profile === null;

  if (isInitializing) {
    return (
      <div className="app-bg min-h-dvh flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-16 h-16 rounded-3xl balance-gradient flex items-center justify-center shadow-glow animate-pulse">
            <Wallet className="w-8 h-8 text-white" />
          </div>
          <Loader2 className="w-5 h-5 animate-spin text-muted-foreground" />
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="app-bg min-h-dvh flex items-center justify-center p-6">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="w-full max-w-sm text-center"
        >
          <div className="w-24 h-24 rounded-[2rem] balance-gradient flex items-center justify-center mx-auto mb-8 shadow-glow">
            <img
              src="/assets/generated/paywallet-logo-transparent.dim_200x200.png"
              alt="PayWallet"
              className="w-16 h-16 object-contain"
            />
          </div>
          <h1 className="font-display text-4xl font-bold mb-3 bg-clip-text text-transparent bg-gradient-to-br from-foreground to-muted-foreground">
            PayWallet
          </h1>
          <p className="text-muted-foreground text-base mb-2">
            Your digital wallet for fast,
          </p>
          <p className="text-muted-foreground text-base mb-10">
            secure money transfers.
          </p>

          <div className="glass-card rounded-3xl p-6 space-y-4 text-left mb-8">
            {[
              { icon: "💸", label: "Instant transfers" },
              { icon: "🧾", label: "Pay bills easily" },
              { icon: "🔒", label: "Secured by Internet Computer" },
            ].map(({ icon, label }) => (
              <div key={label} className="flex items-center gap-3">
                <span className="text-xl">{icon}</span>
                <span className="text-sm font-medium">{label}</span>
              </div>
            ))}
          </div>

          <Button
            onClick={login}
            disabled={loginStatus === "logging-in"}
            className="w-full h-14 rounded-2xl text-base font-semibold bg-primary hover:bg-primary/90 shadow-glow gap-2"
          >
            {loginStatus === "logging-in" ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" /> Connecting...
              </>
            ) : (
              <>
                <Shield className="w-5 h-5" /> Connect with Internet Identity
              </>
            )}
          </Button>
          <p className="text-xs text-muted-foreground mt-4">
            Powered by Internet Computer Protocol
          </p>
        </motion.div>
      </div>
    );
  }

  if (profileLoading && !isFetched) {
    return (
      <div className="app-bg min-h-dvh flex items-center justify-center">
        <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (showProfileSetup) {
    return <SetupProfile onDone={() => {}} />;
  }

  const PAGE_COMPONENTS: Record<Tab, React.ReactElement> = {
    home: <Dashboard onTabChange={setActiveTab} />,
    history: <History />,
    scan: <ScanPay />,
    contacts: <Contacts />,
    profile: <Profile />,
  };

  return (
    <div className="app-bg min-h-dvh">
      <div className="max-w-[480px] mx-auto relative min-h-dvh overflow-hidden">
        <AnimatePresence mode="wait">
          <motion.main
            key={activeTab}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2 }}
            className="min-h-dvh overflow-y-auto"
          >
            {PAGE_COMPONENTS[activeTab]}
          </motion.main>
        </AnimatePresence>
        <BottomNav active={activeTab} onChange={setActiveTab} />
      </div>
    </div>
  );
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AppInner />
      <Toaster position="top-center" richColors />
    </QueryClientProvider>
  );
}
