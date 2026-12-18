"use client";

import { useId, useState, useTransition } from "react";
import { CircleCheck, Flag } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import { Textarea } from "@/components/ui/text-area";
import { OTHER_DETAILS_MAX } from "@/lib/report/other-details";

export function ReportDialog({
  title,
  reasons,
  detailsPlaceholder,
  onClose,
  onSubmit,
}: {
  title: string;
  reasons: readonly { label: string; description: string }[];
  detailsPlaceholder: string;
  onClose: () => void;
  onSubmit: (reason: string, details: string) => Promise<{ error: string }>;
}) {
  const reasonGroup = useId();
  const [reason, setReason] = useState("");
  const [details, setDetails] = useState("");
  const [error, setError] = useState("");
  const [pending, startTransition] = useTransition();
  const [done, setDone] = useState(false);
  const isOther = reason === "Other";

  const close = () => {
    if (!pending) onClose();
  };

  const submit = () => {
    setError("");
    startTransition(async () => {
      try {
        const result = await onSubmit(reason, isOther ? details.trim() : "");
        if (result.error) {
          setError(result.error);
          return;
        }
        setDone(true);
      } catch {
        setError("Report could not be submitted. Please try again.");
      }
    });
  };

  if (done) {
    return (
      <Modal
        key="success"
        open
        onClose={onClose}
        centered
        eyebrow={
          <span className="inline-grid size-16 place-items-center rounded-full bg-sage-soft text-olive ring-8 ring-sage-faint">
            <CircleCheck size={30} aria-hidden="true" />
          </span>
        }
        title="Thanks for your report"
        lead="Our moderation team will review it against the Avancado community guidelines. Reports are private, so no one will know who sent it."
        footer={
          <div className="flex w-full! justify-center">
            <Button onClick={onClose}>Done</Button>
          </div>
        }
      />
    );
  }

  return (
    <Modal
      key="form"
      open
      onClose={close}
      eyebrow="Community safety"
      title={title}
      lead="Select the reason that best describes your concern. Your report stays private."
      footer={
        <>
          <Button variant="secondary" onClick={close} disabled={pending}>
            Cancel
          </Button>
          <Button
            loading={pending}
            disabled={!reason || (isOther && !details.trim())}
            onClick={submit}
          >
            <Flag size={16} aria-hidden="true" />
            Report
          </Button>
        </>
      }
    >
      <fieldset className="grid gap-2.5">
        <legend className="sr-only">Reason</legend>
        {reasons.map((item) => (
          <label
            key={item.label}
            className="flex cursor-pointer items-center gap-4 rounded-16 border border-line bg-white px-4 py-3.5 transition-colors hover:border-beige has-[:checked]:border-olive has-[:checked]:bg-sage-faint"
          >
            <input
              type="radio"
              name={reasonGroup}
              value={item.label}
              checked={reason === item.label}
              onChange={() => {
                setReason(item.label);
                setError("");
              }}
              disabled={pending}
              className="size-5 shrink-0 accent-olive"
            />
            <span className="min-w-0">
              <span className="block text-[15px] font-semibold text-brown">
                {item.label}
              </span>
              <span className="mt-0.5 block text-sm text-muted">
                {item.description}
              </span>
            </span>
          </label>
        ))}
      </fieldset>
      {isOther && (
        <label className="mt-3 block">
          <span className="sr-only">What is wrong?</span>
          <Textarea
            value={details}
            onValueChange={(value) => {
              setDetails(value);
              setError("");
            }}
            rows={3}
            maxLength={OTHER_DETAILS_MAX}
            disabled={pending}
            placeholder={detailsPlaceholder}
            autoFocus
          />
        </label>
      )}
      {error ? (
        <p role="alert" className="mt-3 text-sm text-coral">
          {error}
        </p>
      ) : null}
    </Modal>
  );
}
