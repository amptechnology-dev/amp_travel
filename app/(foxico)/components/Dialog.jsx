"use client";
import { useEffect } from "react";
import { X } from "lucide-react";

export function Dialog({ open, onOpenChange, children }) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => e.key === "Escape" && onOpenChange(false);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      document.removeEventListener("keydown", onKey);
    };
  }, [open, onOpenChange]);

  if (!open) return null;
  return (
    <div className="fx-dialog-overlay" onMouseDown={(e) => e.target === e.currentTarget && onOpenChange(false)}>
      <div className="fx-dialog-box" role="dialog" aria-modal="true">
        {children}
        <button type="button" className="fx-dialog-close" aria-label="Close" onClick={() => onOpenChange(false)}>
          <X size={16} />
        </button>
      </div>
    </div>
  );
}
export const DialogContent = ({ className = "", children }) => <div className={`fx-dialog-content ${className}`}>{children}</div>;
export const DialogTitle = ({ className = "", ...p }) => <h2 className={`fx-dialog-title ${className}`} {...p} />;
export const DialogDescription = ({ className = "", ...p }) => <p className={className} {...p} />;