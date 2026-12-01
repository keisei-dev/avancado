"use client";

import { useRouter } from "next/navigation";
import { useTransition, useState } from "react";
import { SearchField } from "@/components/ui/search-field";

export function adminSearchHref(
  pathname: string,
  keptParams: Record<string, string | undefined>,
  q: string,
): string {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(keptParams)) {
    if (key === "q" || key === "page" || !value) continue;
    params.set(key, value);
  }
  const trimmed = q.trim();
  if (trimmed) params.set("q", trimmed);
  const query = params.toString();
  return query ? `${pathname}?${query}` : pathname;
}

export function AdminSearchField({
  pathname,
  keptParams,
  defaultValue,
  label,
  placeholder,
  className,
}: {
  pathname: string;
  keptParams: Record<string, string | undefined>;
  defaultValue: string;
  label: string;
  placeholder?: string;
  className?: string;
}) {
  const router = useRouter();
  const [, startTransition] = useTransition();
  const [value, setValue] = useState(defaultValue);

  function go(next: string) {
    startTransition(() => {
      router.replace(adminSearchHref(pathname, keptParams, next), {
        scroll: false,
      });
    });
  }

  return (
    <SearchField
      label={label}
      placeholder={placeholder}
      value={value}
      onValueChange={(next) => {
        setValue(next);
        go(next);
      }}
      size="sm"
      className={className}
      onKeyDown={(event) => {
        if (event.key === "Enter") event.preventDefault();
      }}
    />
  );
}
