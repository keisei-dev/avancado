"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { SearchField } from "@/components/ui/search-field";

const DEBOUNCE_MS = 300;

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

/** Empty text applies at once. Other typing waits DEBOUNCE_MS. */
export function useDebouncedSearch(value: string, delay = DEBOUNCE_MS): string {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const wait = value.trim() === "" ? 0 : delay;
    const timer = window.setTimeout(() => setDebounced(value), wait);
    return () => window.clearTimeout(timer);
  }, [value, delay]);

  if (value.trim() === "") return "";
  return debounced;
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
  const [value, setValue] = useState(defaultValue);
  const timer = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timer.current) window.clearTimeout(timer.current);
    };
  }, []);

  function go(next: string) {
    router.push(adminSearchHref(pathname, keptParams, next));
  }

  function onValueChange(next: string) {
    setValue(next);
    if (timer.current) window.clearTimeout(timer.current);
    if (next.trim() === "") {
      go("");
      return;
    }
    timer.current = window.setTimeout(() => go(next), DEBOUNCE_MS);
  }

  return (
    <SearchField
      label={label}
      placeholder={placeholder}
      value={value}
      onValueChange={onValueChange}
      size="sm"
      className={className}
      onKeyDown={(event) => {
        if (event.key !== "Enter") return;
        event.preventDefault();
        if (timer.current) window.clearTimeout(timer.current);
        go(value);
      }}
    />
  );
}
