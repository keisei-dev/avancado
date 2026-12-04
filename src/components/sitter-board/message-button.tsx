"use client";

import { useState, useTransition, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { openRequestChat } from "@/app/sitter-board/message-actions";

export function MessageButton({
  requestId,
  applicantId,
  className,
  children,
}: {
  requestId: string;
  applicantId?: string;
  className: string;
  children: ReactNode;
}) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  const open = () => {
    setError(null);
    startTransition(async () => {
      const result = await openRequestChat(requestId, applicantId);
      if (!result.ok) {
        setError(result.error);
        return;
      }
      router.push(`/messages/${result.conversationId}`);
    });
  };

  return (
    <button
      type="button"
      disabled={pending}
      title={error ?? undefined}
      onClick={(event) => {
        // Cards are clickable too
        event.stopPropagation();
        open();
      }}
      className={className}
    >
      {error ? (
        <span className="text-coral">Couldn&apos;t open chat</span>
      ) : (
        children
      )}
    </button>
  );
}
