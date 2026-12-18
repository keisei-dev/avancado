"use client";

import { usePathname, useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";

type BackButtonProps = {
  href?: string;
  children?: React.ReactNode;
};

export function BackButton({ children }: BackButtonProps) {
  const router = useRouter();
  const pathname = usePathname();

  function goBack() {
    if (pathname === "/profile/me") {
      router.push("/profile/me");
    } else if (pathname.startsWith("/profile/")) {
      router.push("/community");
    } else {
      router.back();
    }
  }

  return (
    <button
      type="button"
      onClick={goBack}
      className="inline-flex items-center gap-1 text-sm font-medium text-gray-700 hover:text-gray-900"
    >
      <ArrowLeft className="h-4 w-4" />
      {children ?? "Back"}
    </button>
  );
}
