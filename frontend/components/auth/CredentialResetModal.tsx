"use client";

import { useState, type FormEvent } from "react";
import { KeyRound } from "lucide-react";
import { Modal } from "@/components/ui/modal";
import { requestPasswordReset } from "@/lib/auth";
import { cn } from "@/lib/utils";

interface CredentialResetModalProps {
  open: boolean;
  initialUserId: string;
  onClose: () => void;
}

export function CredentialResetModal({
  open,
  initialUserId,
  onClose,
}: CredentialResetModalProps) {
  const [resetUserId, setResetUserId] = useState(initialUserId);
  const [resetReason, setResetReason] = useState("");
  const [resetBusy, setResetBusy] = useState(false);
  const [resetStatus, setResetStatus] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setResetBusy(true);
    setResetStatus(null);

    const result = await requestPasswordReset(
      resetUserId.trim(),
      resetReason.trim(),
    );

    if (!result.success) {
      setResetStatus({
        type: "error",
        text: result.message ?? "Unable to submit recovery request.",
      });
    } else {
      setResetStatus({
        type: "success",
        text:
          result.message ??
          "If a matching active operator account exists, a reset request has been recorded.",
      });
    }

    setResetBusy(false);
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      titleId="reset-dialog-title"
      title="Credential recovery"
      closeLabel="Close recovery modal"
      icon={
        <span className="w-9 h-9 rounded-full bg-accent-container border border-gold-border clay-badge inline-flex items-center justify-center">
          <KeyRound className="size-4.5 text-accent" aria-hidden="true" />
        </span>
      }
    >
      <p className="font-body text-body-md text-on-surface-variant">
        Enter your assigned Operator User ID to trigger a credential rotation
        request.
      </p>

      <form className="flex flex-col gap-gutter-md" onSubmit={handleSubmit}>
        <label className="flex flex-col gap-gutter-xs">
          <span className="font-label text-label-md text-on-surface">
            Operator User ID
          </span>
          <input
            type="text"
            value={resetUserId}
            onChange={(e) => setResetUserId(e.target.value)}
            placeholder="Enter Operator User ID"
            required
            className="w-full rounded-md bg-surface-container-lowest/90 clay-input border border-outline-variant px-3.5 py-2.5 font-mono text-body-md text-on-surface placeholder:text-outline focus:border-accent focus:ring-2 focus:ring-accent/40 focus:outline-none"
          />
        </label>

        <label className="flex flex-col gap-gutter-xs">
          <span className="font-label text-label-md text-on-surface">
            Audit Note (Optional)
          </span>
          <input
            type="text"
            value={resetReason}
            onChange={(e) => setResetReason(e.target.value)}
            placeholder="Scheduled key rotation"
            className="w-full rounded-md bg-surface-container-lowest/90 clay-input border border-outline-variant px-3.5 py-2.5 font-body text-body-md text-on-surface placeholder:text-outline focus:border-accent focus:ring-2 focus:ring-accent/40 focus:outline-none"
          />
        </label>

        {resetStatus && (
          <div
            role="status"
            className={cn(
              "rounded-md px-3 py-2.5 font-body text-body-md border",
              resetStatus.type === "success"
                ? "bg-primary-container/90 border-primary/50 text-on-primary-container"
                : "bg-error-container border-error/40 text-on-error-container",
            )}
          >
            {resetStatus.text}
          </div>
        )}

        <div className="flex items-center justify-end gap-gutter-sm pt-gutter-xs">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2.5 rounded-md border border-outline-variant text-on-surface-variant hover:text-on-surface hover:bg-surface-container font-label text-label-md transition-colors cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={resetBusy}
            className="px-4 py-2.5 rounded-md bg-accent text-on-accent clay-btn-yellow font-label text-label-md hover:bg-on-accent-container transition-colors disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer"
          >
            {resetBusy ? "Dispatching..." : "Request Reset"}
          </button>
        </div>
      </form>
    </Modal>
  );
}
