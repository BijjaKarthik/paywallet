import { Clock, Home, QrCode, User, Users } from "lucide-react";
import { motion } from "motion/react";

type Tab = "home" | "history" | "scan" | "contacts" | "profile";

interface Props {
  active: Tab;
  onChange: (tab: Tab) => void;
}

const TABS = [
  { id: "home" as Tab, icon: Home, label: "Home" },
  { id: "history" as Tab, icon: Clock, label: "History" },
  { id: "scan" as Tab, icon: QrCode, label: "Pay" },
  { id: "contacts" as Tab, icon: Users, label: "Contacts" },
  { id: "profile" as Tab, icon: User, label: "Profile" },
];

export default function BottomNav({ active, onChange }: Props) {
  return (
    <nav className="bottom-nav fixed bottom-0 left-0 right-0 z-40">
      <div className="max-w-[480px] mx-auto flex items-center pb-safe">
        {TABS.map(({ id, icon: Icon, label }) => {
          const isActive = active === id;
          const isCenter = id === "scan";
          return (
            <button
              type="button"
              key={id}
              data-ocid={`nav.${id}.link`}
              onClick={() => onChange(id)}
              className={`flex-1 flex flex-col items-center pt-3 pb-1 gap-1 transition-all duration-200 relative ${
                isCenter ? "-mt-6" : ""
              }`}
            >
              {isCenter ? (
                <div
                  className={`w-14 h-14 rounded-2xl flex items-center justify-center shadow-glow transition-all duration-200 ${
                    isActive
                      ? "balance-gradient"
                      : "bg-secondary border border-border"
                  }`}
                >
                  <Icon
                    className={`w-6 h-6 ${isActive ? "text-white" : "text-muted-foreground"}`}
                  />
                </div>
              ) : (
                <>
                  {isActive && (
                    <motion.div
                      layoutId="nav-indicator"
                      className="absolute top-0 left-1/2 -translate-x-1/2 w-8 h-0.5 rounded-full bg-primary"
                    />
                  )}
                  <Icon
                    className={`w-5 h-5 transition-colors duration-200 ${
                      isActive ? "text-primary" : "text-muted-foreground"
                    }`}
                  />
                  <span
                    className={`text-[10px] font-medium transition-colors duration-200 ${
                      isActive ? "text-primary" : "text-muted-foreground"
                    }`}
                  >
                    {label}
                  </span>
                </>
              )}
            </button>
          );
        })}
      </div>
    </nav>
  );
}
