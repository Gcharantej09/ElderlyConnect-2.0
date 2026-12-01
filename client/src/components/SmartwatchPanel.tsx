import { useEffect, useRef, useState } from "react";
import {
  Bluetooth,
  BluetoothConnected,
  Droplets,
  Footprints,
  Heart,
  Loader2,
  Watch,
  type LucideIcon,
} from "lucide-react";
import { useLocation } from "wouter";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useAuth } from "@/contexts/AuthContext";
import { useLanguage } from "@/contexts/LanguageContext";
import {
  isWebBluetoothSupported,
  persistDevice,
  scanAndConnect,
  startSimulator,
  syncHealthSample,
  type BleDeviceInfo,
  type BleSample,
  type LiveDeviceHandle,
} from "@/lib/bluetooth";

type Props = {
  onReading?: (sample: BleSample, demo: boolean) => void;
};

function Metric({ icon: Icon, label, value }: { icon: LucideIcon; label: string; value: string }) {
  return (
    <div className="rounded-lg border-2 p-4">
      <Icon className="h-6 w-6 text-primary mb-2" />
      <p className="text-sm text-muted-foreground">{label}</p>
      <p className="text-2xl font-bold">{value}</p>
    </div>
  );
}

export function SmartwatchPanel({ onReading }: Props) {
  const [, setLocation] = useLocation();
  const { isAuthenticated } = useAuth();
  const { t } = useLanguage();
  const [sample, setSample] = useState<BleSample | null>(null);
  const [device, setDevice] = useState<BleDeviceInfo | null>(null);
  const [status, setStatus] = useState<"idle" | "connecting" | "connected" | "error">("idle");
  const [error, setError] = useState<string | null>(null);
  const [supported, setSupported] = useState<boolean | null>(null);
  const handleRef = useRef<LiveDeviceHandle | null>(null);

  useEffect(() => {
    setSupported(isWebBluetoothSupported());
    return () => {
      const handle = handleRef.current;
      if (handle) {
        handle.disconnect().catch(() => {});
        handleRef.current = null;
      }
    };
  }, []);

  async function handleConnect(useSimulator = false) {
    setError(null);
    if (handleRef.current) {
      await handleRef.current.disconnect();
      handleRef.current = null;
      setDevice(null);
      setStatus("idle");
      if (!useSimulator) return;
    }
    setStatus("connecting");
    try {
      const simulate = useSimulator || !isWebBluetoothSupported();
      let dbDeviceId: string | null = null;
      const onSample = (next: BleSample) => {
        setSample(next);
        onReading?.(next, simulate);
        if (!simulate && dbDeviceId) {
          syncHealthSample(next, dbDeviceId).catch(() => {});
        }
      };
      const handle = simulate ? startSimulator(onSample) : await scanAndConnect(onSample);
      handleRef.current = handle;
      setDevice(handle.info);

      if (isAuthenticated) {
        const saved = await persistDevice(handle.info);
        dbDeviceId = saved.id;
      }
      setStatus("connected");
    } catch (err) {
      setStatus("error");
      setError(err instanceof Error ? err.message : t("smartwatch.couldNotConnect"));
      setDevice(null);
      handleRef.current = null;
    }
  }

  const isConnected = status === "connected" && device != null;
  const isDemo = device?.source === "simulator";

  return (
    <Card data-testid="section-smartwatch-live">
      <CardHeader>
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <div className="flex items-center gap-3">
            <div className="h-12 w-12 rounded-lg bg-primary/10 flex items-center justify-center">
              <Watch className="h-6 w-6 text-primary" />
            </div>
            <div>
              <CardTitle className="text-2xl">{t("smartwatch.liveTitle")}</CardTitle>
              <CardDescription>{t("smartwatch.liveDesc")}</CardDescription>
            </div>
          </div>
          <Badge
            variant={isConnected ? "default" : "secondary"}
            className="text-base px-3 py-1"
            data-testid="badge-live-status"
          >
            {isConnected ? (
              <>
                <BluetoothConnected className="h-4 w-4 mr-1" />
                {isDemo ? t("smartwatch.demoConnected") : t("common.connected")}
              </>
            ) : status === "connecting" ? (
              <>
                <Loader2 className="h-4 w-4 mr-1 animate-spin" /> {t("smartwatch.connecting")}
              </>
            ) : (
              <>
                <Bluetooth className="h-4 w-4 mr-1" /> {t("smartwatch.notConnected")}
              </>
            )}
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex gap-2 flex-wrap">
          <Button
            size="lg"
            variant={isConnected ? "destructive" : "default"}
            onClick={() => handleConnect()}
            disabled={status === "connecting"}
            data-testid="button-health-connect"
          >
            {isConnected ? t("smartwatch.disconnect") : t("smartwatch.connectDevice")}
          </Button>
          {!isConnected && (
            <Button
              size="lg"
              variant="outline"
              onClick={() => handleConnect(true)}
              disabled={status === "connecting"}
              data-testid="button-health-demo"
            >
              {t("smartwatch.useDemo")}
            </Button>
          )}
          <Button
            size="lg"
            variant="ghost"
            onClick={() => setLocation("/smartwatch")}
            data-testid="button-health-smartwatch-page"
          >
            {t("smartwatch.fullPage")}
          </Button>
        </div>

        {supported === false && (
          <p className="text-sm text-amber-600 dark:text-amber-400">
            {t("smartwatch.bluetoothShort")}
          </p>
        )}
        {error && (
          <p className="text-sm text-red-600 dark:text-red-400" role="alert">
            {error}
          </p>
        )}

        {isConnected && (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <Metric
              icon={Heart}
              label={t("smartwatch.heartRate")}
              value={sample?.heartRate != null ? `${sample.heartRate} bpm` : "—"}
            />
            <Metric
              icon={Droplets}
              label={t("smartwatch.bloodOxygen")}
              value={sample?.bloodOxygen != null ? `${sample.bloodOxygen}%` : "—"}
            />
            <Metric
              icon={Footprints}
              label={isDemo ? t("smartwatch.stepsDemo") : t("smartwatch.stepsSession")}
              value={sample?.steps != null ? sample.steps.toLocaleString() : "—"}
            />
            <Metric
              icon={BluetoothConnected}
              label={t("smartwatch.lastUpdate")}
              value={sample ? new Date(sample.recordedAt).toLocaleTimeString() : "—"}
            />
          </div>
        )}

        {isDemo && (
          <p className="text-sm text-muted-foreground">
            {t("smartwatch.demoNotSaved")}
          </p>
        )}

        <p className="text-sm text-muted-foreground">
          {t("smartwatch.requirements")}
        </p>
      </CardContent>
    </Card>
  );
}
