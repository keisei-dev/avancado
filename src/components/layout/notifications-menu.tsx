"use client";

// UI library (P2): NotificationsMenu
/**
 * Bell button in the top bar. Click it to open the list.
 * Unread items have a yellow (amber-soft) background.
 * Click an item: it becomes read and opens its linkPath.
 * Closes on outside click and Escape (same as Menu).
 * "Mark all read" makes them all read. Empty list: "You're all caught up."
 */

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Bell } from "lucide-react";

export type NotificationItem = {
  id: string;
  title: string;
  body: string | null;
  isRead: boolean;
  linkPath: string | null;
};

export type NotificationsMenuProps = {
  notifications?: NotificationItem[];
  onMarkAllRead?: () => void | Promise<void>;
  onMarkRead?: (notificationId: string) => void | Promise<void>;
};

export function NotificationsMenu({
  notifications = [],
  onMarkAllRead,
  onMarkRead,
}: NotificationsMenuProps) {
  const [open, setOpen] = useState(false);
  const [readIds, setReadIds] = useState<string[]>([]);
  const menuRef = useRef<HTMLDivElement>(null);

  // While open, close on a click outside the menu or on the Escape key.
  useEffect(() => {
    if (!open) return;

    const handlePointerDown = (event: PointerEvent) => {
      if (!menuRef.current?.contains(event.target as Node)) {
        setOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
      }
    };

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  const items = notifications.map((item) => ({
    ...item,
    isRead: item.isRead || readIds.includes(item.id),
  }));
  const unread = items.filter((item) => !item.isRead).length;

  function markAllRead() {
    setReadIds(notifications.map((item) => item.id));
    void onMarkAllRead?.();
  }

  function handleSelect(item: NotificationItem) {
    setOpen(false);
    if (item.isRead) return;
    setReadIds((previous) => [...previous, item.id]);
    void onMarkRead?.(item.id);
  }

  return (
    <div ref={menuRef} className="relative">
      {/* Bell button */}
      <button
        type="button"
        onClick={() => setOpen(!open)}
        aria-label={`Notifications, ${unread} unread`}
        aria-expanded={open}
        className="relative grid size-10 place-items-center rounded-12 border border-line bg-white text-brown-2 hover:border-line-strong"
      >
        <Bell size={19} />
        {unread > 0 && (
          <span className="absolute -top-1.5 -right-1.5 grid size-[18px] place-items-center rounded-full bg-coral text-[10px] font-bold text-white">
            {unread}
          </span>
        )}
      </button>

      {/* Dropdown: full width on phones, 320px under the bell on bigger screens */}
      {open && (
        <div className="fixed inset-x-4 top-16 z-60 rounded-16 border border-line bg-white shadow-overlay tablet:absolute tablet:inset-x-auto tablet:top-12 tablet:right-0 tablet:w-80">
          <div className="flex items-center justify-between border-b border-line p-3">
            <h3 className="text-sm font-semibold text-brown">Notifications</h3>
            {unread > 0 && (
              <button
                type="button"
                onClick={markAllRead}
                className="text-xs font-semibold text-olive-dark hover:text-olive"
              >
                Mark all read
              </button>
            )}
          </div>

          {items.length === 0 ? (
            <p className="p-6 text-center text-sm text-muted">
              You&apos;re all caught up.
            </p>
          ) : (
            <ul className="max-h-[60vh] overflow-y-auto p-1.5">
              {items.map((item) => (
                <li
                  key={item.id}
                  className={
                    item.isRead
                      ? "p-3 rounded-2xl hover:bg-ivory"
                      : " bg-amber-soft/40 p-3 rounded-12 hover:bg-amber-soft/20"
                  }
                >
                  {item.linkPath ? (
                    <Link
                      href={item.linkPath}
                      onClick={() => handleSelect(item)}
                      className="block"
                    >
                      <ItemText title={item.title} body={item.body} />
                    </Link>
                  ) : (
                    <ItemText title={item.title} body={item.body} />
                  )}
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}

function ItemText({ title, body }: { title: string; body: string | null }) {
  return (
    <>
      <p className="text-sm font-semibold text-brown">{title}</p>
      {body && <p className="text-sm text-muted">{body}</p>}
    </>
  );
}
