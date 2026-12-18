"use client";

import { useLayoutEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import { Flag } from "lucide-react";
import { reportSitterRequest } from "@/app/sitter-board/report-actions";
import { ReportDialog } from "@/components/report/report-dialog";
import { SITTER_REPORT_REASONS } from "@/lib/report/sitter-reasons";

const TRIGGER_CLASS =
  "inline-flex min-h-8 items-center gap-1.5 rounded-10 px-1.5 text-[12px] font-semibold text-coral transition-colors hover:text-coral-hover focus-visible:shadow-focus focus-visible:outline-none";

// ReportDialog submits the label, so it must stay the reason key the server checks
const REASONS = SITTER_REPORT_REASONS.map((reason) => ({
  label: reason.key,
  description: reason.description,
}));

function ReportTriggerLabel() {
  return (
    <>
      <Flag size={14} strokeWidth={2} aria-hidden="true" />
      Report this request
    </>
  );
}

function ReportFooter({ children }: { children: ReactNode }) {
  return (
    <div className="flex w-full min-w-0 flex-1 justify-end border-t border-line pt-4">
      {children}
    </div>
  );
}

export function ReportRequestButton({
  requestId,
  signedIn,
  isOwn,
}: {
  requestId: string;
  signedIn: boolean;
  isOwn: boolean;
}) {
  const [open, setOpen] = useState(false);
  // Next keeps a visited page's state, so close the dialog when we leave
  useLayoutEffect(() => () => setOpen(false), []);

  if (isOwn) {
    return null;
  }

  if (!signedIn) {
    return (
      <ReportFooter>
        <Link href="/login" className={TRIGGER_CLASS}>
          <ReportTriggerLabel />
        </Link>
      </ReportFooter>
    );
  }

  return (
    <div className="flex w-full min-w-0 flex-1 flex-col">
      <ReportFooter>
        <button
          type="button"
          onClick={() => setOpen(true)}
          className={TRIGGER_CLASS}
        >
          <ReportTriggerLabel />
        </button>
      </ReportFooter>
      {open && (
        <ReportDialog
          title="Report this request"
          reasons={REASONS}
          detailsPlaceholder="Tell us what is wrong with this request"
          onClose={() => setOpen(false)}
          onSubmit={async (reason, details) => {
            const formData = new FormData();
            formData.set("requestId", requestId);
            formData.set("reason", reason);
            formData.set("details", details);
            const result = await reportSitterRequest(formData);
            return { error: result.ok ? "" : result.error };
          }}
        />
      )}
    </div>
  );
}
