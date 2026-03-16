import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Clock } from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { TransactionType } from "../backend.d";
import TransactionItem from "../components/TransactionItem";
import { useGetTransactionHistory } from "../hooks/useQueries";

const FILTERS = [
  { id: "all", label: "All" },
  { id: TransactionType.send, label: "Sent" },
  { id: TransactionType.receive, label: "Received" },
  { id: TransactionType.topup, label: "Top-up" },
  { id: TransactionType.billPayment, label: "Bills" },
];

export default function History() {
  const { data: transactions = [], isLoading } = useGetTransactionHistory();
  const [filter, setFilter] = useState("all");

  const sorted = [...transactions].sort((a, b) =>
    Number(b.timestamp - a.timestamp),
  );
  const filtered =
    filter === "all"
      ? sorted
      : sorted.filter((t) => t.transactionType === filter);

  return (
    <div className="px-5 pt-14 pb-28">
      <div className="mb-6">
        <h1 className="font-display text-2xl font-bold">Transactions</h1>
        <p className="text-muted-foreground text-sm mt-1">
          {transactions.length} total records
        </p>
      </div>

      <Tabs value={filter} onValueChange={setFilter}>
        <TabsList
          data-ocid="history.tab"
          className="bg-secondary/50 border border-border w-full h-auto p-1 rounded-xl mb-5 grid grid-cols-5 gap-0.5"
        >
          {FILTERS.map((f) => (
            <TabsTrigger
              key={f.id}
              value={f.id}
              className="rounded-lg text-xs font-medium data-[state=active]:bg-primary data-[state=active]:text-primary-foreground px-1 py-2"
            >
              {f.label}
            </TabsTrigger>
          ))}
        </TabsList>

        {FILTERS.map((f) => (
          <TabsContent key={f.id} value={f.id}>
            {isLoading ? (
              <div className="space-y-1" data-ocid="history.loading_state">
                {[1, 2, 3, 4].map((i) => (
                  <div key={i} className="flex items-center gap-3 py-3">
                    <Skeleton className="w-11 h-11 rounded-2xl" />
                    <div className="flex-1 space-y-2">
                      <Skeleton className="h-4 w-36" />
                      <Skeleton className="h-3 w-24" />
                    </div>
                    <Skeleton className="h-4 w-16" />
                  </div>
                ))}
              </div>
            ) : filtered.length === 0 ? (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                data-ocid="history.empty_state"
                className="text-center py-16"
              >
                <Clock className="w-12 h-12 text-muted-foreground mx-auto mb-4 opacity-30" />
                <p className="text-muted-foreground font-medium">
                  No transactions found
                </p>
                <p className="text-muted-foreground text-sm mt-1">
                  Your activity will appear here
                </p>
              </motion.div>
            ) : (
              <div className="glass-card rounded-2xl overflow-hidden px-3 divide-y divide-border">
                {filtered.map((tx, i) => (
                  <TransactionItem key={tx.id} tx={tx} index={i} />
                ))}
              </div>
            )}
          </TabsContent>
        ))}
      </Tabs>
    </div>
  );
}
