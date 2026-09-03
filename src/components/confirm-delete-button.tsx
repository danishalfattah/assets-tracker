"use client";

import { Button } from "@/components/ui/button";

export function ConfirmDeleteButton({
  confirmMessage,
  label = "Hapus",
  className,
}: {
  confirmMessage: string;
  label?: string;
  className?: string;
}) {
  return (
    <Button
      type="submit"
      variant="ghost"
      size="sm"
      className={className}
      onClick={(e) => {
        if (!confirm(confirmMessage)) {
          e.preventDefault();
        }
      }}
    >
      {label}
    </Button>
  );
}
