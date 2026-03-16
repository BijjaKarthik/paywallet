import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Textarea } from "@/components/ui/textarea";
import { Principal } from "@dfinity/principal";
import { ChevronDown, Loader2, Send } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { useGetContacts, useSendMoney } from "../hooks/useQueries";
import { truncatePrincipal } from "../lib/format";

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  prefillRecipient?: string;
}

export default function SendMoneySheet({
  open,
  onOpenChange,
  prefillRecipient,
}: Props) {
  const [recipient, setRecipient] = useState(prefillRecipient || "");
  const [amount, setAmount] = useState("");
  const [note, setNote] = useState("");
  const [showContacts, setShowContacts] = useState(false);
  const sendMoney = useSendMoney();
  const { data: contacts = [] } = useGetContacts();

  const handleConfirm = async () => {
    const cents = Math.round(Number.parseFloat(amount) * 100);
    if (!cents || cents <= 0) {
      toast.error("Enter a valid amount");
      return;
    }
    if (!recipient.trim()) {
      toast.error("Enter a recipient");
      return;
    }
    try {
      const to = Principal.fromText(recipient.trim());
      await sendMoney.mutateAsync({
        to,
        amount: BigInt(cents),
        description: note || "Transfer",
      });
      toast.success("Money sent successfully!");
      setAmount("");
      setNote("");
      setRecipient("");
      onOpenChange(false);
    } catch (e: any) {
      toast.error(e?.message || "Send failed");
    }
  };

  return (
    <Sheet
      open={open}
      onOpenChange={(v) => {
        onOpenChange(v);
        if (!v) setRecipient(prefillRecipient || "");
      }}
    >
      <SheetContent
        side="bottom"
        className="rounded-t-3xl bg-card border-border pb-safe max-h-[90dvh] overflow-y-auto"
      >
        <SheetHeader className="mb-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-accent/20 flex items-center justify-center">
              <Send className="w-5 h-5 text-accent" />
            </div>
            <SheetTitle className="font-display text-xl">Send Money</SheetTitle>
          </div>
        </SheetHeader>

        <div className="space-y-4">
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label className="text-muted-foreground text-xs uppercase tracking-wider">
                Recipient
              </Label>
              {contacts.length > 0 && (
                <button
                  type="button"
                  onClick={() => setShowContacts(!showContacts)}
                  className="flex items-center gap-1 text-xs text-primary hover:text-primary/80"
                >
                  Contacts{" "}
                  <ChevronDown
                    className={`w-3 h-3 transition-transform ${showContacts ? "rotate-180" : ""}`}
                  />
                </button>
              )}
            </div>
            {showContacts && contacts.length > 0 && (
              <div className="bg-secondary/40 rounded-xl border border-border overflow-hidden">
                {contacts.map((c) => (
                  <button
                    type="button"
                    key={c.principal.toString()}
                    onClick={() => {
                      setRecipient(c.principal.toString());
                      setShowContacts(false);
                    }}
                    className="w-full flex items-center gap-3 px-4 py-3 hover:bg-primary/10 transition-colors text-left border-b border-border last:border-0"
                  >
                    <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center text-primary text-sm font-bold">
                      {c.nickname[0]?.toUpperCase()}
                    </div>
                    <div>
                      <p className="text-sm font-semibold">{c.nickname}</p>
                      <p className="text-xs text-muted-foreground">
                        {truncatePrincipal(c.principal.toString())}
                      </p>
                    </div>
                  </button>
                ))}
              </div>
            )}
            <Input
              data-ocid="send_money.input"
              placeholder="Paste Principal ID..."
              value={recipient}
              onChange={(e) => setRecipient(e.target.value)}
              className="h-12 bg-secondary/50 border-border focus:border-primary/60 rounded-xl font-mono text-sm"
            />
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
              Note (optional)
            </Label>
            <Textarea
              placeholder="What's this for?"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              rows={2}
              className="bg-secondary/50 border-border focus:border-primary/60 rounded-xl resize-none"
            />
          </div>

          <Button
            data-ocid="send_money.submit_button"
            onClick={handleConfirm}
            disabled={sendMoney.isPending || !amount || !recipient}
            className="w-full h-14 rounded-xl text-base font-semibold bg-accent hover:bg-accent/90"
          >
            {sendMoney.isPending ? (
              <Loader2 className="w-5 h-5 animate-spin" />
            ) : (
              "Send Money"
            )}
          </Button>
        </div>
      </SheetContent>
    </Sheet>
  );
}
