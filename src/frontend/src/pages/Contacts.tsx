import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Principal } from "@dfinity/principal";
import { Send, Trash2, UserPlus, Users } from "lucide-react";
import { Loader2 } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import SendMoneySheet from "../components/SendMoneySheet";
import {
  useAddContact,
  useGetContacts,
  useRemoveContact,
} from "../hooks/useQueries";
import { truncatePrincipal } from "../lib/format";

export default function Contacts() {
  const { data: contacts = [], isLoading } = useGetContacts();
  const addContact = useAddContact();
  const removeContact = useRemoveContact();
  const [addOpen, setAddOpen] = useState(false);
  const [principalInput, setPrincipalInput] = useState("");
  const [nicknameInput, setNicknameInput] = useState("");
  const [sendTo, setSendTo] = useState<string | null>(null);

  const handleAddContact = async () => {
    if (!principalInput.trim()) {
      toast.error("Enter a Principal ID");
      return;
    }
    if (!nicknameInput.trim()) {
      toast.error("Enter a nickname");
      return;
    }
    try {
      const principal = Principal.fromText(principalInput.trim());
      await addContact.mutateAsync({
        principal,
        nickname: nicknameInput.trim(),
      });
      toast.success(`${nicknameInput} added to contacts`);
      setPrincipalInput("");
      setNicknameInput("");
      setAddOpen(false);
    } catch (e: any) {
      toast.error(e?.message || "Failed to add contact");
    }
  };

  const handleRemove = async (principal: Principal, nickname: string) => {
    try {
      await removeContact.mutateAsync(principal);
      toast.success(`${nickname} removed`);
    } catch (e: any) {
      toast.error(e?.message || "Failed to remove contact");
    }
  };

  return (
    <div className="px-5 pt-14 pb-28">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="font-display text-2xl font-bold">Contacts</h1>
          <p className="text-muted-foreground text-sm mt-1">
            {contacts.length} saved
          </p>
        </div>
        <Button
          data-ocid="contacts.add_button"
          onClick={() => setAddOpen(true)}
          size="sm"
          className="rounded-xl gap-1.5 bg-primary hover:bg-primary/90"
        >
          <UserPlus className="w-4 h-4" /> Add
        </Button>
      </div>

      {isLoading ? (
        <div className="space-y-3" data-ocid="contacts.loading_state">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="flex items-center gap-3 p-4 glass-card rounded-2xl"
            >
              <div className="w-12 h-12 rounded-2xl bg-secondary animate-pulse" />
              <div className="flex-1 space-y-2">
                <div className="h-4 bg-secondary rounded animate-pulse w-28" />
                <div className="h-3 bg-secondary rounded animate-pulse w-40" />
              </div>
            </div>
          ))}
        </div>
      ) : contacts.length === 0 ? (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          data-ocid="contacts.empty_state"
          className="text-center py-16"
        >
          <Users className="w-12 h-12 text-muted-foreground mx-auto mb-4 opacity-30" />
          <p className="text-muted-foreground font-medium">No contacts yet</p>
          <p className="text-muted-foreground text-sm mt-1">
            Add someone to send money quickly
          </p>
        </motion.div>
      ) : (
        <AnimatePresence>
          <div className="space-y-3">
            {contacts.map((c, i) => (
              <motion.div
                key={c.principal.toString()}
                data-ocid={`contacts.item.${i + 1}`}
                initial={{ opacity: 0, x: -16 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 16 }}
                transition={{ delay: i * 0.05 }}
                className="flex items-center gap-3 p-4 glass-card rounded-2xl"
              >
                <div className="w-12 h-12 rounded-2xl balance-gradient flex items-center justify-center text-white text-lg font-bold flex-shrink-0">
                  {c.nickname[0]?.toUpperCase()}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold">{c.nickname}</p>
                  <p className="text-xs text-muted-foreground font-mono truncate">
                    {truncatePrincipal(c.principal.toString())}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setSendTo(c.principal.toString())}
                    className="w-9 h-9 rounded-xl bg-accent/15 flex items-center justify-center text-accent hover:bg-accent/25 transition-colors"
                  >
                    <Send className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    data-ocid={`contacts.delete_button.${i + 1}`}
                    onClick={() => handleRemove(c.principal, c.nickname)}
                    disabled={removeContact.isPending}
                    className="w-9 h-9 rounded-xl bg-destructive/15 flex items-center justify-center text-destructive hover:bg-destructive/25 transition-colors"
                  >
                    {removeContact.isPending ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <Trash2 className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </motion.div>
            ))}
          </div>
        </AnimatePresence>
      )}

      {/* Add Contact Sheet */}
      <Sheet open={addOpen} onOpenChange={setAddOpen}>
        <SheetContent
          side="bottom"
          className="rounded-t-3xl bg-card border-border pb-safe"
        >
          <SheetHeader className="mb-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-primary/20 flex items-center justify-center">
                <UserPlus className="w-5 h-5 text-primary" />
              </div>
              <SheetTitle className="font-display text-xl">
                Add Contact
              </SheetTitle>
            </div>
          </SheetHeader>

          <div className="space-y-4">
            <div className="space-y-2">
              <Label className="text-muted-foreground text-xs uppercase tracking-wider">
                Nickname
              </Label>
              <Input
                data-ocid="contacts.add_button"
                placeholder="e.g. Alice Smith"
                value={nicknameInput}
                onChange={(e) => setNicknameInput(e.target.value)}
                className="h-12 bg-secondary/50 border-border focus:border-primary/60 rounded-xl"
              />
            </div>
            <div className="space-y-2">
              <Label className="text-muted-foreground text-xs uppercase tracking-wider">
                Principal ID
              </Label>
              <Input
                placeholder="2vxsx-fae..."
                value={principalInput}
                onChange={(e) => setPrincipalInput(e.target.value)}
                className="h-12 bg-secondary/50 border-border focus:border-primary/60 rounded-xl font-mono text-sm"
              />
            </div>
            <Button
              onClick={handleAddContact}
              disabled={
                addContact.isPending || !principalInput || !nicknameInput
              }
              className="w-full h-14 rounded-xl text-base font-semibold bg-primary hover:bg-primary/90"
            >
              {addContact.isPending ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : (
                "Add Contact"
              )}
            </Button>
          </div>
        </SheetContent>
      </Sheet>

      {sendTo && (
        <SendMoneySheet
          open={!!sendTo}
          onOpenChange={(v) => {
            if (!v) setSendTo(null);
          }}
          prefillRecipient={sendTo}
        />
      )}
    </div>
  );
}
