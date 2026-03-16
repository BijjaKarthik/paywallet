import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Loader2, PlusCircle } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { useTopUpWallet } from "../hooks/useQueries";

const QUICK_AMOUNTS = [10, 50, 100, 500];

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export default function AddMoneySheet({ open, onOpenChange }: Props) {
  const [amount, setAmount] = useState("");
  const topUp = useTopUpWallet();

  const handleConfirm = async () => {
    const cents = Math.round(Number.parseFloat(amount) * 100);
    if (!cents || cents <= 0) {
      toast.error("Enter a valid amount");
      return;
    }
    try {
      await topUp.mutateAsync(BigInt(cents));
      toast.success(`Added ${amount && `$${amount}`} to your wallet!`);
      setAmount("");
      onOpenChange(false);
    } catch (e: any) {
      toast.error(e?.message || "Top-up failed");
    }
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="bottom"
        className="rounded-t-3xl bg-card border-border pb-safe"
      >
        <SheetHeader className="mb-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-primary/20 flex items-center justify-center">
              <PlusCircle className="w-5 h-5 text-primary" />
            </div>
            <SheetTitle className="font-display text-xl">Add Money</SheetTitle>
          </div>
        </SheetHeader>

        <div className="space-y-5">
          <div className="grid grid-cols-4 gap-2">
            {QUICK_AMOUNTS.map((a) => (
              <button
                type="button"
                key={a}
                onClick={() => setAmount(String(a))}
                className={`py-2.5 rounded-xl text-sm font-semibold border transition-all duration-150 ${
                  amount === String(a)
                    ? "bg-primary/20 border-primary text-primary"
                    : "bg-secondary/50 border-border text-muted-foreground hover:border-primary/50"
                }`}
              >
                ${a}
              </button>
            ))}
          </div>

          <div className="space-y-2">
            <Label className="text-muted-foreground text-xs uppercase tracking-wider">
              Amount
            </Label>
            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground text-lg font-semibold">
                $
              </span>
              <Input
                data-ocid="add_money.input"
                type="number"
                placeholder="0.00"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="pl-8 h-14 text-2xl font-display bg-secondary/50 border-border focus:border-primary/60 rounded-xl"
              />
            </div>
          </div>

          <Button
            data-ocid="add_money.submit_button"
            onClick={handleConfirm}
            disabled={topUp.isPending || !amount}
            className="w-full h-14 rounded-xl text-base font-semibold bg-primary hover:bg-primary/90"
          >
            {topUp.isPending ? (
              <Loader2 className="w-5 h-5 animate-spin" />
            ) : (
              "Add Money"
            )}
          </Button>
        </div>
      </SheetContent>
    </Sheet>
  );
}
