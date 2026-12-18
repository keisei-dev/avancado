"use client";

import {
  createContext,
  useCallback,
  useContext,
  useState,
  type ReactNode,
} from "react";
import { Eye, Flag, Lock, Trash2 } from "lucide-react";
import {
  deleteSitterRequest,
  dismissSitterReport,
  hideSitterRequest,
  resolveSitterReport,
  restoreSitterRequest,
} from "@/app/admin/(protected)/sitter-requests/actions";
import { RelativePostedAt } from "@/components/admin/community-controls";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import { Toast } from "@/components/ui/toast";
import { cn } from "@/lib/cn";

type SitterActionResult = { ok: boolean };

const SitterRequestsToastContext = createContext<
  ((text: string) => void) | null
>(null);

export function SitterRequestsToastProvider({
  children,
}: {
  children: ReactNode;
}) {
  // New id so the same toast can show again
  const [notice, setNotice] = useState<{ id: number; text: string } | null>(
    null,
  );
  const showNotice = useCallback((text: string) => {
    setNotice((prev) => ({ id: (prev?.id ?? 0) + 1, text }));
  }, []);

  return (
    <SitterRequestsToastContext.Provider value={showNotice}>
      {children}
      {notice ? <Toast key={notice.id} message={notice.text} /> : null}
    </SitterRequestsToastContext.Provider>
  );
}

export function SitterRequestActionForm({
  action,
  message,
  onSubmit,
  children,
}: {
  action: (formData: FormData) => Promise<SitterActionResult>;
  message: string;
  onSubmit?: () => void;
  children: ReactNode;
}) {
  const showNotice = useContext(SitterRequestsToastContext);

  return (
    <form
      action={async (formData) => {
        const result = await action(formData);
        if (result.ok) showNotice?.(message);
      }}
      onSubmit={onSubmit}
    >
      {children}
    </form>
  );
}

type ViewRequest = {
  id: string;
  title: string;
  description: string;
  areaName: string;
  startAt: Date | string;
  status: string;
  applicantCount: number;
  selectedSitterName: string | null;
  author: { name: string };
  pet: { name: string; breed: string };
  openReports: {
    id: string;
    reason: string;
    createdAt: Date;
    reporterName: string;
  }[];
};

function shortRequestId(id: string) {
  return `SR-${id.slice(0, 6).toUpperCase()}`;
}

function formatSittingDate(date: Date | string) {
  const value = typeof date === "string" ? new Date(date) : date;
  return value.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  });
}

function requestStatusLabel(status: string) {
  switch (status) {
    case "MATCHED":
      return "Matched";
    case "DONE":
      return "Done";
    case "CANCELLED":
      return "Cancelled";
    case "HIDDEN":
      return "Hidden";
    default:
      return "Open";
  }
}

const ACTION_BTN =
  "inline-flex h-8 items-center gap-1.5 rounded-10 border border-line bg-white px-2.5 text-[12px] font-medium text-brown-2 outline-none hover:bg-ivory focus-visible:shadow-focus";

const PILL_BADGE =
  "inline-flex min-h-6 items-center gap-1 whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold leading-none";

function StatusBadge({ status }: { status: string }) {
  return (
    <span
      className={cn(
        PILL_BADGE,
        status === "OPEN"
          ? "bg-success-soft text-success"
          : status === "MATCHED"
            ? "bg-sage-soft text-olive-hover"
            : status === "DONE"
              ? "bg-sky-soft text-sky-ink"
              : "bg-cream text-muted",
      )}
    >
      {requestStatusLabel(status)}
    </span>
  );
}

function DetailCard({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  return (
    <div className="rounded-12 bg-ivory px-3.5 py-3">
      <p className="text-[12px] text-muted">{label}</p>
      <div className="mt-1 text-sm font-semibold text-brown">{children}</div>
    </div>
  );
}

export function ViewSitterRequestButton({ request }: { request: ViewRequest }) {
  const [open, setOpen] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const owner = request.author.name.trim() || "Member";
  const hidden = request.status === "HIDDEN";

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className={ACTION_BTN}
      >
        <Eye size={15} aria-hidden="true" />
        View
      </button>
      <Modal
        open={open}
        onClose={() => setOpen(false)}
        eyebrow="Request details"
        title="Match & contact log"
        lead={request.title}
        size="wide"
        footer={
          <>
            <SitterRequestActionForm
              action={hidden ? restoreSitterRequest : hideSitterRequest}
              message={hidden ? "Request is visible again." : "Request hidden."}
              onSubmit={() => setOpen(false)}
            >
              <input type="hidden" name="requestId" value={request.id} />
              <Button type="submit" variant="secondary">
                {hidden ? "Unhide request" : "Hide request"}
              </Button>
            </SitterRequestActionForm>
            <Button
              variant="danger"
              onClick={() => {
                setOpen(false);
                setConfirmDelete(true);
              }}
            >
              <Trash2 size={16} aria-hidden="true" />
              Delete
            </Button>
          </>
        }
      >
        <div className="grid gap-3 text-sm">
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
            <DetailCard label="Pet owner">{owner}</DetailCard>
            <DetailCard label="Selected sitter">
              {request.selectedSitterName ?? "Not selected"}
            </DetailCard>
            <DetailCard label="Current status">
              <StatusBadge status={request.status} />
            </DetailCard>
            <DetailCard label="Post ID">
              <span title={request.id}>{shortRequestId(request.id)}</span>
            </DetailCard>
            <DetailCard label="Applicants">{request.applicantCount}</DetailCard>
            <DetailCard label="Sitting date">
              {formatSittingDate(request.startAt)}
            </DetailCard>
          </div>
          {request.description ? (
            <p className="whitespace-pre-wrap leading-6 text-muted">
              {request.description}
            </p>
          ) : null}
          {request.openReports.length > 0 ? (
            <div className="flex gap-3 rounded-12 bg-coral-soft px-4 py-3.5 text-coral">
              <Flag size={16} className="mt-0.5 shrink-0" aria-hidden="true" />
              <div className="min-w-0 flex-1">
                <p className="text-[13px] font-semibold">Open reports</p>
                <ul className="mt-1 grid gap-2">
                  {request.openReports.map((report) => (
                    <li
                      key={report.id}
                      className="flex flex-wrap items-center justify-between gap-2"
                    >
                      <span className="min-w-0 text-[13px] break-words">
                        {report.reason}
                        {" · "}
                        <RelativePostedAt at={report.createdAt} dayLabel />
                      </span>
                      <span className="flex gap-1.5">
                        <form action={resolveSitterReport}>
                          <input
                            type="hidden"
                            name="reportId"
                            value={report.id}
                          />
                          <button type="submit" className={ACTION_BTN}>
                            Resolve
                          </button>
                        </form>
                        <SitterRequestActionForm
                          action={dismissSitterReport}
                          message="Report dismissed."
                        >
                          <input
                            type="hidden"
                            name="reportId"
                            value={report.id}
                          />
                          <button type="submit" className={ACTION_BTN}>
                            Dismiss
                          </button>
                        </SitterRequestActionForm>
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          ) : null}
          <div className="flex gap-3 rounded-12 bg-sky-soft px-4 py-3.5 text-sky-ink">
            <Lock size={20} className="mt-0.5 shrink-0" aria-hidden="true" />
            <div>
              <p className="text-[13px] font-semibold">
                Contact log is protected
              </p>
              <p className="mt-0.5 text-[13px] leading-5 text-brown-2">
                Private contact information is only unlocked when a dispute
                report requires investigation.
              </p>
            </div>
          </div>
        </div>
      </Modal>
      <DeleteSitterRequestConfirm
        open={confirmDelete}
        requestId={request.id}
        onClose={() => setConfirmDelete(false)}
        onCancel={() => {
          setConfirmDelete(false);
          setOpen(true);
        }}
      />
    </>
  );
}

function DeleteSitterRequestConfirm({
  open,
  requestId,
  onClose,
  onCancel,
}: {
  open: boolean;
  requestId: string;
  onClose: () => void;
  onCancel?: () => void;
}) {
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  const close = () => {
    if (pending) return;
    setError(null);
    onClose();
  };

  const cancel = () => {
    if (pending) return;
    setError(null);
    (onCancel ?? onClose)();
  };

  async function submit(formData: FormData) {
    setError(null);
    setPending(true);
    try {
      const result = await deleteSitterRequest(formData);
      if (result.error) {
        setError(result.error);
        return;
      }
      onClose();
    } catch {
      setError("This request could not be deleted. Try again.");
    } finally {
      setPending(false);
    }
  }

  return (
    <Modal
      open={open}
      onClose={close}
      eyebrow={<span className="text-olive-dark">Permanent action</span>}
      title="Delete this sitter request?"
      lead="This permanently removes it from Avancado and cannot be undone. Use Hide if you might want to restore it later."
      footer={
        <>
          <Button variant="secondary" onClick={cancel} disabled={pending}>
            Cancel
          </Button>
          <form action={submit}>
            <input type="hidden" name="requestId" value={requestId} />
            <Button type="submit" variant="danger" loading={pending}>
              <Trash2 size={16} aria-hidden="true" />
              Delete permanently
            </Button>
          </form>
        </>
      }
    >
      {error ? (
        <p
          role="alert"
          className="rounded-12 border border-coral/20 bg-coral-soft px-3 py-2 text-sm text-coral"
        >
          {error}
        </p>
      ) : null}
    </Modal>
  );
}

export function DeleteSitterRequestButton({
  requestId,
}: {
  requestId: string;
}) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="inline-flex h-8 items-center gap-1.5 rounded-10 border border-line bg-white px-2.5 text-[12px] font-medium text-coral outline-none hover:bg-ivory focus-visible:shadow-focus"
      >
        <Trash2 size={15} aria-hidden="true" />
        Delete
      </button>
      <DeleteSitterRequestConfirm
        open={open}
        requestId={requestId}
        onClose={() => setOpen(false)}
      />
    </>
  );
}
