import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Check, Copy, QrCode, ScanLine } from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import { truncatePrincipal } from "../lib/format";
import { useQRScanner } from "../qr-code/useQRScanner";

export default function ScanPay() {
  const { identity } = useInternetIdentity();
  const [copied, setCopied] = useState(false);
  const principal = identity?.getPrincipal().toString() ?? "";

  const qrImageUrl = principal
    ? `https://api.qrserver.com/v1/create-qr-code/?size=220x220&format=png&margin=10&data=${encodeURIComponent(principal)}`
    : "";

  const handleCopy = () => {
    if (!principal) return;
    navigator.clipboard.writeText(principal);
    setCopied(true);
    toast.success("Principal ID copied!");
    setTimeout(() => setCopied(false), 2000);
  };

  const scanner = useQRScanner({
    facingMode: "environment",
    scanInterval: 150,
    maxResults: 3,
  });

  return (
    <div className="px-5 pt-14 pb-28">
      <div className="mb-6">
        <h1 className="font-display text-2xl font-bold">Scan & Pay</h1>
        <p className="text-muted-foreground text-sm mt-1">
          Share your QR or scan to pay
        </p>
      </div>

      <Tabs defaultValue="receive">
        <TabsList className="bg-secondary/50 border border-border w-full h-auto p-1 rounded-xl mb-6">
          <TabsTrigger
            value="receive"
            className="flex-1 rounded-lg data-[state=active]:bg-primary data-[state=active]:text-primary-foreground"
          >
            <QrCode className="w-4 h-4 mr-2" /> My QR
          </TabsTrigger>
          <TabsTrigger
            value="scan"
            className="flex-1 rounded-lg data-[state=active]:bg-primary data-[state=active]:text-primary-foreground"
          >
            <ScanLine className="w-4 h-4 mr-2" /> Scanner
          </TabsTrigger>
        </TabsList>

        <TabsContent value="receive">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.4 }}
            className="flex flex-col items-center"
          >
            <div className="glass-card rounded-3xl p-6 w-full max-w-xs mx-auto mb-6">
              <p className="text-center text-xs text-muted-foreground uppercase tracking-wider mb-5">
                Your Payment QR
              </p>
              <div className="bg-white rounded-2xl p-3 mx-auto w-fit">
                {qrImageUrl ? (
                  <img
                    src={qrImageUrl}
                    alt="Payment QR Code"
                    className="w-[200px] h-[200px] block"
                  />
                ) : (
                  <div className="w-[200px] h-[200px] flex items-center justify-center">
                    <QrCode className="w-16 h-16 text-background/40" />
                  </div>
                )}
              </div>
              <div className="mt-5 p-3 bg-secondary/50 rounded-xl">
                <p className="text-xs text-center font-mono text-muted-foreground break-all">
                  {principal ? truncatePrincipal(principal, 12) : "—"}
                </p>
              </div>
            </div>

            <Button
              onClick={handleCopy}
              variant="outline"
              className="gap-2 rounded-xl border-border hover:border-primary/60 hover:bg-primary/10"
            >
              {copied ? (
                <Check className="w-4 h-4 text-green-400" />
              ) : (
                <Copy className="w-4 h-4" />
              )}
              {copied ? "Copied!" : "Copy Principal ID"}
            </Button>
          </motion.div>
        </TabsContent>

        <TabsContent value="scan">
          <div className="space-y-4">
            <div className="relative rounded-2xl overflow-hidden bg-secondary/40 border border-border aspect-square">
              <video
                ref={scanner.videoRef}
                playsInline
                muted
                className="w-full h-full object-cover"
              />
              <canvas ref={scanner.canvasRef} className="hidden" />
              {!scanner.isActive && (
                <div className="absolute inset-0 flex flex-col items-center justify-center gap-4">
                  <ScanLine className="w-12 h-12 text-muted-foreground opacity-40" />
                  <p className="text-muted-foreground text-sm">
                    Camera inactive
                  </p>
                </div>
              )}
              {scanner.isActive && (
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                  <div
                    className="w-52 h-52 border-2 border-primary rounded-2xl"
                    style={{
                      boxShadow: "0 0 0 9999px oklch(0 0 0 / 0.5)",
                    }}
                  />
                </div>
              )}
            </div>

            {scanner.error && (
              <p
                data-ocid="scan.error_state"
                className="text-destructive text-sm text-center"
              >
                {scanner.error.message}
              </p>
            )}

            <div className="flex gap-3">
              <Button
                onClick={() =>
                  scanner.isActive
                    ? scanner.stopScanning()
                    : scanner.startScanning()
                }
                disabled={scanner.isLoading || scanner.isSupported === false}
                className="flex-1 rounded-xl h-12 bg-primary hover:bg-primary/90"
              >
                {scanner.isLoading
                  ? "Loading..."
                  : scanner.isActive
                    ? "Stop"
                    : "Start Scanning"}
              </Button>
              {scanner.isActive && (
                <Button
                  variant="outline"
                  onClick={() => scanner.switchCamera()}
                  disabled={scanner.isLoading}
                  className="rounded-xl h-12 border-border"
                >
                  Flip
                </Button>
              )}
            </div>

            {scanner.qrResults.length > 0 && (
              <div className="glass-card rounded-2xl p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-semibold">Scanned Results</p>
                  <button
                    type="button"
                    onClick={() => scanner.clearResults()}
                    className="text-xs text-muted-foreground hover:text-foreground"
                  >
                    Clear
                  </button>
                </div>
                {scanner.qrResults.map((r, i) => (
                  <div
                    key={r.timestamp}
                    data-ocid={`scan.item.${i + 1}`}
                    className="p-3 bg-secondary/40 rounded-xl"
                  >
                    <p className="text-xs font-mono text-muted-foreground break-all">
                      {r.data}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
