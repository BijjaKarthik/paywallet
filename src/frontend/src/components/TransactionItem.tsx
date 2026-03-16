import { ArrowDownLeft, ArrowUpRight, PlusCircle, Receipt } from "lucide-react";
import { TransactionType } from "../backend.d";
import type { Transaction } from "../backend.d";
import { formatCurrency, formatDate, truncatePrincipal } from "../lib/format";

const TYPE_CONFIG = {
  [TransactionType.send]: {
    icon: ArrowUpRight,
    label: "Sent",
    iconBg: "bg-red-500/15",
    iconColor: "text-red-400",
    amountClass: "amount-negative",
    prefix: "-",
  },
  [TransactionType.receive]: {
    icon: ArrowDownLeft,
    label: "Received",
    iconBg: "bg-green-500/15",
    iconColor: "text-green-400",
    amountClass: "amount-positive",
    prefix: "+",
  },
  [TransactionType.topup]: {
    icon: PlusCircle,
    label: "Top-up",
    iconBg: "bg-primary/15",
    iconColor: "text-primary",
    amountClass: "amount-positive",
    prefix: "+",
  },
  [TransactionType.billPayment]: {
    icon: Receipt,
    label: "Bill",
    iconBg: "bg-yellow-500/15",
    iconColor: "text-yellow-400",
    amountClass: "amount-negative",
    prefix: "-",
  },
};

interface Props {
  tx: Transaction;
  index?: number;
}

export default function TransactionItem({ tx, index }: Props) {
  const cfg = TYPE_CONFIG[tx.transactionType];
  const Icon = cfg.icon;

  return (
    <div
      data-ocid={index !== undefined ? `history.item.${index + 1}` : undefined}
      className="flex items-center gap-3 py-3 px-1"
    >
      <div
        className={`w-11 h-11 rounded-2xl flex items-center justify-center flex-shrink-0 ${cfg.iconBg}`}
      >
        <Icon className={`w-5 h-5 ${cfg.iconColor}`} />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-semibold truncate">
          {tx.description || cfg.label}
        </p>
        {tx.counterparty && (
          <p className="text-xs text-muted-foreground truncate">
            {truncatePrincipal(tx.counterparty.toString())}
          </p>
        )}
      </div>
      <div className="text-right flex-shrink-0">
        <p className={`text-sm font-bold ${cfg.amountClass}`}>
          {cfg.prefix}
          {formatCurrency(tx.amount)}
        </p>
        <p className="text-xs text-muted-foreground">
          {formatDate(tx.timestamp)}
        </p>
      </div>
    </div>
  );
}
