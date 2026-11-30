import type { ReactNode } from "react";

const TONES = {
  sage: { tile: "bg-sage-faint", icon: "bg-sage-soft text-olive-dark" },
  peach: { tile: "bg-peach-soft", icon: "bg-peach text-peach-ink" },
  sky: { tile: "bg-sky-soft", icon: "bg-sky text-sky-ink" },
  butter: { tile: "bg-amber-soft", icon: "bg-amber text-amber-ink" },
  lavender: { tile: "bg-lavender/40", icon: "bg-lavender text-lavender-ink" },
};

type StatTileProps = {
  tone: keyof typeof TONES;
  icon: ReactNode;
  value: ReactNode;
  label: string;
  note?: ReactNode;
  small?: boolean;
};

export function StatTile({
  tone,
  icon,
  value,
  label,
  note,
  small = false,
}: StatTileProps) {
  const colors = TONES[tone];
  return (
    // Phone: a short row (icon left, text right). sm and up: a tile (icon on top), same as before.
    <div
      className={`flex items-center gap-3 rounded-16 px-4 py-3 sm:flex-col sm:items-start sm:gap-0.5 sm:p-4 ${colors.tile}`}
    >
      <span
        className={`grid size-9 shrink-0 place-items-center rounded-full sm:mb-2 ${colors.icon}`}
      >
        {icon}
      </span>
      <div className="flex min-w-0 flex-col gap-0.5">
        <strong
          className={`font-display font-extrabold leading-tight text-brown ${
            small ? "text-lg sm:text-xl" : "text-xl sm:text-2xl"
          }`}
        >
          {value}
        </strong>
        <span className="text-sm font-semibold text-brown-2">{label}</span>
        {note && <small className="text-xs text-muted">{note}</small>}
      </div>
    </div>
  );
}
