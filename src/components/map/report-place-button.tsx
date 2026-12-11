"use client";

import { useLayoutEffect, useState } from "react";
import Link from "next/link";
import { Flag } from "lucide-react";
import { reportPlace } from "@/app/map/report-actions";
import { ReportDialog } from "@/components/report/report-dialog";
import { PLACE_REPORT_REASONS } from "@/lib/report/place-reasons";

export function ReportPlaceButton({
  placeId,
  signedIn,
  className,
  withIcon = true,
}: {
  placeId: string;
  signedIn: boolean;
  className: string;
  withIcon?: boolean;
}) {
  const [open, setOpen] = useState(false);
  // Next keeps a visited page's state, so close the dialog when we leave.
  useLayoutEffect(() => () => setOpen(false), []);

  const label = (
    <>
      {withIcon && <Flag size={15} aria-hidden="true" />}
      Report incorrect info
    </>
  );

  if (!signedIn) {
    return (
      <Link href="/login" className={className}>
        {label}
      </Link>
    );
  }

  return (
    <>
      <button type="button" onClick={() => setOpen(true)} className={className}>
        {label}
      </button>
      {open && (
        <ReportDialog
          title="Report this place"
          reasons={PLACE_REPORT_REASONS}
          detailsPlaceholder="Tell us what is wrong with this listing"
          onClose={() => setOpen(false)}
          onSubmit={async (reason, details) => {
            const formData = new FormData();
            formData.set("placeId", placeId);
            formData.set("reason", reason);
            formData.set("details", details);
            const result = await reportPlace(formData);
            return { error: result.ok ? "" : result.error };
          }}
        />
      )}
    </>
  );
}
