import { Button } from "@/components/ui/Button";
import { tokenManagerInstance } from "@/services/auth/tokenManager";
import clsx from "clsx";
import { Clock3, RefreshCw } from "lucide-react";
import { useEffect, useState } from "react";

interface Props {
  open: boolean;
  onRenew: () => Promise<void>;
}

export function SessionRenewalDialog({ open, onRenew }: Props) {
  const [, setTick] = useState(0);
  const [isRenewing, setIsRenewing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    const timer = window.setInterval(() => setTick((tick) => tick + 1), 1000);
    return () => window.clearInterval(timer);
  }, [open]);

  if (!open) return null;

  const remaining = Math.max(tokenManagerInstance.getRemainingTime() ?? 0, 0);
  const urgent = remaining <= 15_000;
  const countdown = Math.ceil(remaining / 1000);
  const time = `${Math.floor(countdown / 60)
    .toString()
    .padStart(2, "0")}:${(countdown % 60).toString().padStart(2, "0")}`;

  const renew = async () => {
    setError(null);
    setIsRenewing(true);
    try {
      await onRenew();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Não foi possível renovar a sessão. Tente novamente.",
      );
    } finally {
      setIsRenewing(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center bg-neutral-950/50 p-4 backdrop-blur-sm"
      role="presentation"
    >
      <section
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="session-renewal-title"
        aria-describedby="session-renewal-description"
        className="w-full max-w-sm rounded-3xl bg-white p-6 text-center shadow-2xl"
      >
        <div
          className={clsx(
            "mx-auto mb-4 grid h-14 w-14 place-items-center rounded-2xl",
            urgent ? "bg-red-100 text-red-700" : "bg-yellow-100 text-yellow-700",
          )}
        >
          <Clock3 className="h-7 w-7" aria-hidden="true" />
        </div>
        <h2
          id="session-renewal-title"
          className="text-lg font-semibold text-neutral-900"
        >
          Sua sessão está prestes a expirar
        </h2>
        <p
          id="session-renewal-description"
          className="mt-2 text-sm text-neutral-600"
        >
          Renove agora para continuar usando a aplicação.
        </p>
        <p
          aria-live="polite"
          className={clsx(
            "my-5 font-mono text-4xl font-semibold tabular-nums",
            urgent ? "text-red-700" : "text-yellow-700",
          )}
        >
          {time}
        </p>
        {error && (
          <p role="alert" className="mb-4 text-sm text-red-700">
            {error}
          </p>
        )}
        <Button
          type="button"
          onClick={() => void renew()}
          loading={isRenewing}
          disabled={remaining === 0}
          fullWidth
          iconLeft={<RefreshCw className="h-4 w-4" />}
        >
          Renovar sessão
        </Button>
      </section>
    </div>
  );
}
