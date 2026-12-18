"use client";

import { useEffect, useState } from "react";
import { Toast } from "@/components/ui/toast";

export const PROFILE_SAVED_EVENT = "profile-saved";
const DEFAULT_MESSAGE = "Your profile has been updated.";

export default function ProfileSavedToast() {
  const [toast, setToast] = useState<{ id: number; message: string } | null>(
    null,
  );

  useEffect(() => {
    const show = (event: Event) => {
      // A form may send its own text:
      // new CustomEvent(PROFILE_SAVED_EVENT, { detail: "..." })
      const detail = (event as CustomEvent<unknown>).detail;
      setToast((current) => ({
        id: (current?.id ?? 0) + 1,
        message: typeof detail === "string" ? detail : DEFAULT_MESSAGE,
      }));
    };
    window.addEventListener(PROFILE_SAVED_EVENT, show);
    return () => window.removeEventListener(PROFILE_SAVED_EVENT, show);
  }, []);

  return toast ? <Toast key={toast.id} message={toast.message} /> : null;
}
