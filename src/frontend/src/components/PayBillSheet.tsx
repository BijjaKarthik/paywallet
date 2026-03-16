import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Droplets, Loader2, Phone, Receipt, Wifi, Zap } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { BillCategory } from "../backend.d";
import { usePayBill } from "../hooks/useQueries";

const CATEGORIES = [
  {
    id: BillCategory.mobile,
    label: "Mobile",
    icon: Phone,
    color: "text-blue-400",
  },
  {
    id: BillCategory.electricity,
    label: "Electricity",
    icon: Zap,
    color: "text-yellow-400",
  },
  {
    id: BillCategory.water,
    label: "Water",
    icon: Droplets,
    color: "text-cyan-400",
  },
  {
    id: BillCategory.internet,
    label: "Internet",
    icon: Wifi,
    color: "text-green-400",
  },
];

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export default function PayBillSheet({ open, onOpenChange }: Props) {
  const [category, setCategory] = useState<BillCategory | null>(null);
  const [amount, setAmount] = useState("");
  const [description, setDescription] = useState("");
  const payBill = usePayBill();

  const handleConfirm = async () => {
    if (!category) {
      toast.error("Select a bill category");
      return;
    }
    const cents = Math.round(Number.parseFloat(amount) * 100);
    if (!cents || cents <= 0) {
      toast.error("Enter a valid amount");
      return;
    }
    if (!description.trim()) {
      toast.error("Enter a description");
      return;
    }
    try {
      await payBill.mutateAsync({
        category,
        amount: BigInt(cents),
        description,
      });
      toast.success("Bill paid successfully!");
      setCategory(null);
      setAmount("");
      setDescription("");
      onOpenChange(false);
    } catch (e: any) {
      toast.error(e?.message || "Payment failed");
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
            <div className="w-10 h-10 rounded-2xl bg-yellow-500/20 flex items-center justify-center">
              <Receipt className="w-5 h-5 text-yellow-400" />
            </div>
            <SheetTitle className="font-display text-xl">Pay Bill</SheetTitle>
          </div>
        </SheetHeader>

        <div className="space-y-5">
          <div className="space-y-2">
            <Label className="text-muted-foreground text-xs uppercase tracking-wider">
              Category
            </Label>
            <div className="grid grid-cols-4 gap-2">
              {CATEGORIES.map(({ id, label, icon: Icon, color }) => (
                <button
                  type="button"
                  key={id}
                  data-ocid="pay_bill.select"
                  onClick={() => setCategory(id)}
                  className={`flex flex-col items-center gap-2 py-3 rounded-xl border transition-all duration-150 ${
                    category === id
                      ? "bg-primary/15 border-primary"
                      : "bg-secondary/40 border-border hover:border-primary/40"
                  }`}
                >
                  <Icon className={`w-5 h-5 ${color}`} />
                  <span className="text-xs font-medium">{label}</span>
                </button>
              ))}
            </div>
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
                data-ocid="pay_bill.input"
                type="number"
                placeholder="0.00"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="pl-8 h-14 text-2xl font-display bg-secondary/50 border-border focus:border-primary/60 rounded-xl"
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label className="text-muted-foreground text-xs uppercase tracking-wider">
              Description
            </Label>
            <Input
              placeholder="e.g. Electricity bill - January"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="h-12 bg-secondary/50 border-border focus:border-primary/60 rounded-xl"
            />
          </div>

          <Button
            data-ocid="pay_bill.submit_button"
            onClick={handleConfirm}
            disabled={payBill.isPending || !category || !amount || !description}
            className="w-full h-14 rounded-xl text-base font-semibold bg-yellow-500/90 hover:bg-yellow-500 text-background"
          >
            {payBill.isPending ? (
              <Loader2 className="w-5 h-5 animate-spin" />
            ) : (
              "Pay Bill"
            )}
          </Button>
        </div>
      </SheetContent>
    </Sheet>
  );
}
