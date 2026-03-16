import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useQueryClient } from "@tanstack/react-query";
import {
  Check,
  Copy,
  LogOut,
  Pencil,
  Save,
  TrendingDown,
  TrendingUp,
  Wallet,
  X,
} from "lucide-react";
import { Loader2 } from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import { TransactionType } from "../backend.d";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import {
  useGetCallerUserProfile,
  useGetTransactionHistory,
  useGetWalletBalance,
  useSaveProfile,
} from "../hooks/useQueries";
import { formatCurrency, truncatePrincipal } from "../lib/format";

export default function Profile() {
  const { identity, clear } = useInternetIdentity();
  const qc = useQueryClient();
  const { data: profile } = useGetCallerUserProfile();
  const { data: transactions = [] } = useGetTransactionHistory();
  const { data: balance } = useGetWalletBalance();
  const saveProfile = useSaveProfile();

  const [editing, setEditing] = useState(false);
  const [displayName, setDisplayName] = useState(profile?.displayName || "");
  const [copied, setCopied] = useState(false);

  const principal = identity?.getPrincipal().toString() ?? "";

  const totalSent = transactions
    .filter(
      (t) =>
        t.transactionType === TransactionType.send ||
        t.transactionType === TransactionType.billPayment,
    )
    .reduce((sum, t) => sum + t.amount, BigInt(0));

  const totalReceived = transactions
    .filter(
      (t) =>
        t.transactionType === TransactionType.receive ||
        t.transactionType === TransactionType.topup,
    )
    .reduce((sum, t) => sum + t.amount, BigInt(0));

  const handleCopyPrincipal = () => {
    navigator.clipboard.writeText(principal);
    setCopied(true);
    toast.success("Principal ID copied!");
    setTimeout(() => setCopied(false), 2000);
  };

  const handleSave = async () => {
    if (!displayName.trim()) {
      toast.error("Name cannot be empty");
      return;
    }
    try {
      await saveProfile.mutateAsync(displayName.trim());
      toast.success("Profile updated!");
      setEditing(false);
    } catch (e: any) {
      toast.error(e?.message || "Failed to update");
    }
  };

  const handleLogout = async () => {
    await clear();
    qc.clear();
  };

  return (
    <div className="px-5 pt-14 pb-28">
      <div className="mb-6">
        <h1 className="font-display text-2xl font-bold">Profile</h1>
      </div>

      {/* Profile Card */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass-card rounded-3xl p-6 mb-5"
      >
        <div className="flex items-start gap-4 mb-5">
          <div className="w-16 h-16 rounded-2xl balance-gradient flex items-center justify-center text-white text-2xl font-bold flex-shrink-0">
            {(profile?.displayName?.[0] || "?").toUpperCase()}
          </div>
          <div className="flex-1 min-w-0">
            {editing ? (
              <div className="flex items-center gap-2">
                <Input
                  data-ocid="profile.input"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleSave()}
                  className="h-10 bg-secondary/50 border-border focus:border-primary/60 rounded-xl"
                  autoFocus
                />
                <button
                  type="button"
                  onClick={handleSave}
                  disabled={saveProfile.isPending}
                  className="w-9 h-9 rounded-xl bg-primary/20 flex items-center justify-center text-primary"
                >
                  {saveProfile.isPending ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Save className="w-4 h-4" />
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setEditing(false);
                    setDisplayName(profile?.displayName || "");
                  }}
                  className="w-9 h-9 rounded-xl bg-secondary/50 flex items-center justify-center text-muted-foreground"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <p className="font-display text-xl font-bold truncate">
                  {profile?.displayName || "—"}
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setEditing(true);
                    setDisplayName(profile?.displayName || "");
                  }}
                  className="w-7 h-7 rounded-lg bg-secondary/50 flex items-center justify-center text-muted-foreground hover:text-foreground transition-colors"
                >
                  <Pencil className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
            <p className="text-muted-foreground text-xs mt-1">PayWallet User</p>
          </div>
        </div>

        <div className="p-3 bg-secondary/50 rounded-xl flex items-center gap-3">
          <div className="flex-1 min-w-0">
            <p className="text-xs text-muted-foreground mb-0.5">Principal ID</p>
            <p className="text-xs font-mono text-foreground/80 truncate">
              {truncatePrincipal(principal, 10)}
            </p>
          </div>
          <button
            type="button"
            onClick={handleCopyPrincipal}
            className="w-8 h-8 rounded-lg bg-primary/15 flex items-center justify-center text-primary hover:bg-primary/25 transition-colors flex-shrink-0"
          >
            {copied ? (
              <Check className="w-3.5 h-3.5" />
            ) : (
              <Copy className="w-3.5 h-3.5" />
            )}
          </button>
        </div>
      </motion.div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-3 mb-5">
        {[
          {
            label: "Balance",
            value: formatCurrency(balance ?? BigInt(0)),
            icon: Wallet,
            color: "text-primary",
            bg: "bg-primary/15",
          },
          {
            label: "Sent",
            value: formatCurrency(totalSent),
            icon: TrendingDown,
            color: "text-red-400",
            bg: "bg-red-500/15",
          },
          {
            label: "Received",
            value: formatCurrency(totalReceived),
            icon: TrendingUp,
            color: "text-green-400",
            bg: "bg-green-500/15",
          },
        ].map(({ label, value, icon: Icon, color, bg }) => (
          <div key={label} className="glass-card rounded-2xl p-4">
            <div
              className={`w-8 h-8 rounded-xl ${bg} flex items-center justify-center mb-3`}
            >
              <Icon className={`w-4 h-4 ${color}`} />
            </div>
            <p className="font-display font-bold text-sm leading-tight">
              {value}
            </p>
            <p className="text-muted-foreground text-xs mt-0.5">{label}</p>
          </div>
        ))}
      </div>

      {/* Save Button (shown when editing inline) */}
      {editing && (
        <Button
          data-ocid="profile.save_button"
          onClick={handleSave}
          disabled={saveProfile.isPending}
          className="w-full h-12 rounded-xl font-semibold bg-primary hover:bg-primary/90 mb-4"
        >
          {saveProfile.isPending ? (
            <Loader2 className="w-5 h-5 animate-spin" />
          ) : (
            "Save Changes"
          )}
        </Button>
      )}

      {/* Logout */}
      <Button
        onClick={handleLogout}
        variant="outline"
        className="w-full h-12 rounded-xl border-destructive/40 text-destructive hover:bg-destructive/10 hover:text-destructive gap-2"
      >
        <LogOut className="w-4 h-4" /> Sign Out
      </Button>

      {/* Footer */}
      <p className="text-center text-xs text-muted-foreground mt-8">
        © {new Date().getFullYear()}. Built with ❤️ using{" "}
        <a
          href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(typeof window !== "undefined" ? window.location.hostname : "")}`}
          target="_blank"
          rel="noopener noreferrer"
          className="text-primary hover:underline"
        >
          caffeine.ai
        </a>
      </p>
    </div>
  );
}
