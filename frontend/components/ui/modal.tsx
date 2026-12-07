"use client";

import { useEffect, type ReactNode } from "react";
import { X } from "lucide-react";

interface ModalProps {
  open: boolean;
  onClose: () => void;
  titleId: string;
  title: string;
  closeLabel: string;
  icon?: ReactNode;
  children: ReactNode;
}

export function Modal({
  open,
  onClose,
  titleId,
  title,
  closeLabel,
  icon,
  children,
}: ModalProps) {
  useEffect(() => {
    if (!open) return;

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        onClose();
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
      className="fixed inset-0 z-50 flex items-center justify-center p-gutter-md bg-surface-container-lowest/80 backdrop-blur-md"
    >
      <div className="w-full max-w-md rounded-xl glass-panel border border-gold-border/60 p-gutter-lg sm:p-gutter-xl flex flex-col gap-gutter-md">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            {icon}
            <h2
              id={titleId}
              className="font-headline text-headline-md text-on-surface"
            >
              {title}
            </h2>
          </div>
          <button
            type="button"
            aria-label={closeLabel}
            onClick={onClose}
            className="w-9 h-9 rounded-md inline-flex items-center justify-center text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary cursor-pointer"
          >
            <X className="size-5" aria-hidden="true" />
          </button>
        </div>

        {children}
      </div>
    </div>
  );
}
