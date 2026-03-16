import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Loader2, Wallet } from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import { useSaveProfile } from "../hooks/useQueries";

interface Props {
  onDone: () => void;
}

export default function SetupProfile({ onDone }: Props) {
  const [name, setName] = useState("");
  const saveProfile = useSaveProfile();

  const handleSubmit = async () => {
    if (!name.trim()) {
      toast.error("Please enter your name");
      return;
    }
    try {
      await saveProfile.mutateAsync(name.trim());
      toast.success("Welcome to PayWallet!");
      onDone();
    } catch (e: any) {
      toast.error(e?.message || "Failed to save profile");
    }
  };

  return (
    <div className="app-bg min-h-dvh flex items-center justify-center p-6">
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: "easeOut" }}
        className="w-full max-w-sm"
      >
        <div className="text-center mb-10">
          <div className="w-20 h-20 rounded-3xl balance-gradient flex items-center justify-center mx-auto mb-6 shadow-glow">
            <Wallet className="w-10 h-10 text-white" />
          </div>
          <h1 className="font-display text-3xl font-bold mb-2">
            Almost there!
          </h1>
          <p className="text-muted-foreground">
            Set your display name to get started
          </p>
        </div>

        <div className="glass-card rounded-3xl p-6 space-y-4">
          <Input
            data-ocid="profile.input"
            placeholder="Your full name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleSubmit()}
            className="h-14 text-lg bg-secondary/50 border-border focus:border-primary/60 rounded-xl"
          />
          <Button
            data-ocid="profile.save_button"
            onClick={handleSubmit}
            disabled={saveProfile.isPending || !name.trim()}
            className="w-full h-14 rounded-xl text-base font-semibold bg-primary hover:bg-primary/90"
          >
            {saveProfile.isPending ? (
              <Loader2 className="w-5 h-5 animate-spin" />
            ) : (
              "Get Started"
            )}
          </Button>
        </div>
      </motion.div>
    </div>
  );
}
