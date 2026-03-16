import { Skeleton } from "@/components/ui/skeleton";
import {
  Eye,
  EyeOff,
  PlusCircle,
  QrCode,
  Receipt,
  Send,
  TrendingUp,
} from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import AddMoneySheet from "../components/AddMoneySheet";
import PayBillSheet from "../components/PayBillSheet";
import SendMoneySheet from "../components/SendMoneySheet";
import TransactionItem from "../components/TransactionItem";
import {
  useGetCallerUserProfile,
  useGetTransactionHistory,
  useGetWalletBalance,
} from "../hooks/useQueries";
import { formatCurrency } from "../lib/format";

interface Props {
  onTabChange: (
    tab: "home" | "history" | "scan" | "contacts" | "profile",
  ) => void;
}

export default function Dashboard({ onTabChange }: Props) {
  const [showBalance, setShowBalance] = useState(true);
  const [addMoneyOpen, setAddMoneyOpen] = useState(false);
  const [sendMoneyOpen, setSendMoneyOpen] = useState(false);
  const [payBillOpen, setPayBillOpen] = useState(false);

  const { data: balance, isLoading: balanceLoading } = useGetWalletBalance();
  const { data: transactions = [], isLoading: txLoading } =
    useGetTransactionHistory();
  const { data: profile } = useGetCallerUserProfile();

  const recentTx = [...transactions]
    .sort((a, b) => Number(b.timestamp - a.timestamp))
    .slice(0, 5);

  const QUICK_ACTIONS = [
    {
      label: "Add Money",
      icon: PlusCircle,
      color: "text-primary",
      bg: "bg-primary/15",
      onClick: () => setAddMoneyOpen(true),
      ocid: "dashboard.add_money_button",
    },
    {
      label: "Send",
      icon: Send,
      color: "text-accent",
      bg: "bg-accent/15",
      onClick: () => setSendMoneyOpen(true),
      ocid: "dashboard.send_money_button",
    },
    {
      label: "Pay Bill",
      icon: Receipt,
      color: "text-yellow-400",
      bg: "bg-yellow-500/15",
      onClick: () => setPayBillOpen(true),
      ocid: "dashboard.pay_bill_button",
    },
    {
      label: "Scan",
      icon: QrCode,
      color: "text-green-400",
      bg: "bg-green-500/15",
      onClick: () => onTabChange("scan"),
      ocid: "dashboard.scan_button",
    },
  ];

  return (
    <div className="min-h-full">
      {/* Header */}
      <div className="px-5 pt-12 pb-6">
        <div className="flex items-center justify-between mb-1">
          <div>
            <p className="text-muted-foreground text-sm">Good morning,</p>
            <h1 className="font-display text-2xl font-bold">
              {profile?.displayName || "Welcome"}!
            </h1>
          </div>
          <img
            src="/assets/generated/paywallet-logo-transparent.dim_200x200.png"
            alt="PayWallet"
            className="w-10 h-10 object-contain"
          />
        </div>
      </div>

      {/* Balance Card */}
      <div className="px-5 mb-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="balance-gradient rounded-3xl p-6 shadow-glow relative overflow-hidden"
        >
          {/* Decorative circles */}
          <div className="absolute -right-8 -top-8 w-40 h-40 rounded-full bg-white/5" />
          <div className="absolute -right-4 bottom-0 w-24 h-24 rounded-full bg-white/5" />

          <div className="relative">
            <div className="flex items-center justify-between mb-1">
              <p className="text-white/70 text-sm font-medium">Total Balance</p>
              <button
                type="button"
                onClick={() => setShowBalance(!showBalance)}
                className="text-white/70 hover:text-white transition-colors"
              >
                {showBalance ? (
                  <Eye className="w-4 h-4" />
                ) : (
                  <EyeOff className="w-4 h-4" />
                )}
              </button>
            </div>
            {balanceLoading ? (
              <Skeleton className="h-12 w-48 bg-white/20 rounded-xl" />
            ) : (
              <p className="font-display text-4xl font-bold text-white tracking-tight">
                {showBalance ? formatCurrency(balance ?? BigInt(0)) : "••••••"}
              </p>
            )}
            <div className="flex items-center gap-1.5 mt-3">
              <TrendingUp className="w-3.5 h-3.5 text-white/60" />
              <span className="text-white/60 text-xs">PayWallet Balance</span>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Quick Actions */}
      <div className="px-5 mb-6">
        <div className="grid grid-cols-4 gap-3">
          {QUICK_ACTIONS.map(
            ({ label, icon: Icon, color, bg, onClick, ocid }, i) => (
              <motion.button
                key={label}
                data-ocid={ocid}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 + i * 0.05, duration: 0.35 }}
                onClick={onClick}
                className="quick-action-btn"
              >
                <div
                  className={`w-11 h-11 rounded-2xl flex items-center justify-center ${bg}`}
                >
                  <Icon className={`w-5 h-5 ${color}`} />
                </div>
                <span className="text-xs font-medium text-muted-foreground">
                  {label}
                </span>
              </motion.button>
            ),
          )}
        </div>
      </div>

      {/* Recent Transactions */}
      <div className="px-5 pb-28">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-display text-lg font-semibold">
            Recent Activity
          </h2>
          <button
            type="button"
            onClick={() => onTabChange("history")}
            className="text-xs text-primary font-medium hover:text-primary/80 transition-colors"
          >
            View all
          </button>
        </div>

        <div className="glass-card rounded-2xl overflow-hidden">
          {txLoading ? (
            <div className="p-4 space-y-4" data-ocid="dashboard.loading_state">
              {[1, 2, 3].map((i) => (
                <div key={i} className="flex items-center gap-3">
                  <Skeleton className="w-11 h-11 rounded-2xl" />
                  <div className="flex-1 space-y-2">
                    <Skeleton className="h-4 w-32" />
                    <Skeleton className="h-3 w-20" />
                  </div>
                  <Skeleton className="h-4 w-16" />
                </div>
              ))}
            </div>
          ) : recentTx.length === 0 ? (
            <div
              data-ocid="dashboard.empty_state"
              className="py-10 text-center"
            >
              <PlusCircle className="w-10 h-10 text-muted-foreground mx-auto mb-3 opacity-40" />
              <p className="text-muted-foreground text-sm">
                No transactions yet
              </p>
              <p className="text-muted-foreground text-xs mt-1">
                Add money to get started
              </p>
            </div>
          ) : (
            <div className="divide-y divide-border px-3">
              {recentTx.map((tx, i) => (
                <TransactionItem key={tx.id} tx={tx} index={i} />
              ))}
            </div>
          )}
        </div>
      </div>

      <AddMoneySheet open={addMoneyOpen} onOpenChange={setAddMoneyOpen} />
      <SendMoneySheet open={sendMoneyOpen} onOpenChange={setSendMoneyOpen} />
      <PayBillSheet open={payBillOpen} onOpenChange={setPayBillOpen} />
    </div>
  );
}
