"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { FileText, Trash2 } from "lucide-react";
import {
  approveVerification,
  deleteUser,
  getIdDocumentUrl,
  rejectVerification,
} from "@/app/admin/(protected)/users/actions";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";

export function UsersPerPageSelect({
  value,
  hrefs,
}: {
  value: number;
  hrefs: Record<5 | 10 | 25, string>;
}) {
  const router = useRouter();

  return (
    <label className="flex items-center gap-2 text-[13px] text-muted">
      Rows per page
      <select
        value={value}
        onChange={(event) => {
          const next = Number(event.target.value);
          if (next === 5 || next === 10 || next === 25) {
            router.push(hrefs[next]);
          }
        }}
        className="h-10 rounded-10 border border-line bg-white px-2 text-[13px] font-medium text-brown sm:h-8"
      >
        <option value={5}>5</option>
        <option value={10}>10</option>
        <option value={25}>25</option>
      </select>
    </label>
  );
}

export function DeleteUserButton({
  userId,
  userName,
  disabled,
}: {
  userId: string;
  userName: string;
  disabled?: boolean;
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [removed, setRemoved] = useState(false);

  const close = () => {
    if (pending) return;
    const shouldRefresh = removed;
    setError(null);
    setRemoved(false);
    setOpen(false);
    if (shouldRefresh) router.refresh();
  };

  async function submit(formData: FormData) {
    setError(null);
    setPending(true);
    try {
      const result = await deleteUser(formData);
      if (result.removed) {
        setRemoved(true);
        setError(result.error);
        return;
      }
      if (result.error) {
        setError(result.error);
        return;
      }
      setOpen(false);
    } catch {
      setError("This account could not be deleted. Try again.");
    } finally {
      setPending(false);
    }
  }

  return (
    <>
      <button
        type="button"
        disabled={disabled}
        onClick={() => {
          setError(null);
          setRemoved(false);
          setOpen(true);
        }}
        className="inline-flex h-8 items-center gap-1.5 rounded-10 border border-line bg-white px-2.5 text-[12px] font-medium text-coral disabled:cursor-not-allowed disabled:opacity-45"
      >
        <Trash2 size={14} aria-hidden="true" />
        Delete
      </button>
      <Modal
        open={open}
        onClose={close}
        eyebrow={
          <span className="text-olive-dark">
            {removed ? "Account removed" : "Permanent action"}
          </span>
        }
        title={
          removed ? `${userName} was removed` : `Delete ${userName}’s account?`
        }
        lead={
          removed
            ? (error ?? "This user and their data were deleted from Avancado.")
            : "This permanently deletes this user and all of their data. This can't be undone."
        }
        footer={
          removed ? (
            <Button variant="secondary" onClick={close}>
              Close
            </Button>
          ) : (
            <>
              <Button variant="secondary" onClick={close} disabled={pending}>
                Cancel
              </Button>
              <form action={submit}>
                <input type="hidden" name="userId" value={userId} />
                <Button type="submit" variant="danger" loading={pending}>
                  Delete permanently
                </Button>
              </form>
            </>
          )
        }
      >
        {!removed && error ? (
          <p
            role="alert"
            className="rounded-12 border border-coral/20 bg-coral-soft px-3 py-2 text-sm text-coral"
          >
            {error}
          </p>
        ) : null}
      </Modal>
    </>
  );
}

export function ReviewDocumentButton({
  name,
  email,
  documentLabel,
  verificationId,
  disabled,
}: {
  name: string;
  email: string;
  documentLabel: string;
  verificationId: string;
  disabled?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [pending, setPending] = useState(false);
  const [url, setUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function openReview() {
    setOpen(true);
    setPending(true);
    setUrl(null);
    setError(null);
    try {
      const result = await getIdDocumentUrl(verificationId);
      setUrl(result.url ?? null);
      setError(result.error);
    } catch {
      setError("The ID file could not be loaded. Try again.");
    } finally {
      setPending(false);
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={() => void openReview()}
        className="inline-flex h-8 items-center rounded-10 border border-line bg-white px-2.5 text-[12px] font-medium text-brown-2"
      >
        Review
      </button>
      <Modal
        open={open}
        onClose={() => setOpen(false)}
        eyebrow="Identity document"
        title={name}
        lead={email}
        footer={
          <VerificationDecisionButtons
            verificationId={verificationId}
            disabled={disabled}
            onSettled={() => setOpen(false)}
          />
        }
      >
        <div className="grid gap-3">
          <div className="flex items-center gap-3 rounded-12 bg-ivory p-3">
            <span className="grid h-10 w-10 place-items-center rounded-10 bg-white text-olive-hover">
              <FileText size={18} aria-hidden="true" />
            </span>
            <div>
              <p className="text-sm font-semibold text-brown">
                {documentLabel}
              </p>
              <p className="text-[13px] text-muted">
                {pending
                  ? "Loading the ID file…"
                  : url
                    ? "This preview expires in about a minute."
                    : "No preview is available."}
              </p>
            </div>
          </div>
          {url ? (
            // Signed Storage URLs are not in next/image remotePatterns.
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={url}
              alt={`${name}’s ${documentLabel}`}
              className="max-h-[420px] w-full rounded-12 border border-line object-contain bg-ivory"
            />
          ) : null}
          {error ? (
            <p
              role="alert"
              className="rounded-12 border border-coral/20 bg-coral-soft px-3 py-2 text-sm text-coral"
            >
              {error}
            </p>
          ) : null}
        </div>
      </Modal>
    </>
  );
}

export function VerificationDecisionButtons({
  verificationId,
  disabled,
  onSettled,
}: {
  verificationId: string;
  disabled?: boolean;
  onSettled?: () => void;
}) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState<"approve" | "reject" | null>(null);

  async function submit(decision: "approve" | "reject") {
    if (pending) return;
    setError(null);
    setPending(decision);
    const formData = new FormData();
    formData.set("verificationId", verificationId);
    try {
      const result =
        decision === "approve"
          ? await approveVerification(formData)
          : await rejectVerification(formData);
      if (result.error) {
        setError(result.error);
        return;
      }
      onSettled?.();
      router.refresh();
    } catch {
      setError("This request could not be updated. Try again.");
    } finally {
      setPending(null);
    }
  }

  return (
    <div className="grid gap-1.5">
      <div className="flex flex-wrap items-center gap-1.5">
        <button
          type="button"
          disabled={disabled || pending !== null}
          onClick={() => void submit("reject")}
          className="inline-flex h-8 items-center gap-1.5 rounded-10 border border-line bg-white px-2.5 text-[12px] font-medium text-brown-2 disabled:cursor-not-allowed disabled:opacity-45"
        >
          {pending === "reject" ? "Rejecting…" : "Reject"}
        </button>
        <button
          type="button"
          disabled={disabled || pending !== null}
          onClick={() => void submit("approve")}
          className="inline-flex h-8 items-center gap-1.5 rounded-10 border border-olive bg-olive px-2.5 text-[12px] font-medium text-white hover:bg-olive-hover disabled:cursor-not-allowed disabled:opacity-45"
        >
          {pending === "approve" ? "Approving…" : "Approve"}
        </button>
      </div>
      {error ? (
        <p role="alert" className="text-[12px] text-coral">
          {error}
        </p>
      ) : null}
    </div>
  );
}
