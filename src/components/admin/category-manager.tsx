"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { GripVertical, Pencil, Plus, Trash2 } from "lucide-react";
import {
  deleteCategory,
  saveCategory,
  saveCategoryOrder,
} from "@/app/admin/(protected)/spots/actions";
import { CATEGORY_ICONS, categoryIcon } from "@/components/map/categories";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import type { SpotCategory } from "@/components/admin/spots-board";

const iconButtonClass =
  "grid size-8 place-items-center rounded-10 border border-line bg-white text-brown transition-colors hover:bg-ivory disabled:cursor-not-allowed disabled:opacity-40";

type Editing = { id?: string; name: string; slug: string };

export function CategoryManager({
  categories,
  onClose,
  onDone,
}: {
  categories: SpotCategory[];
  onClose: () => void;
  onDone: (message: string) => void;
}) {
  const [editing, setEditing] = useState<Editing | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  // Order while dragging or saving
  const [order, setOrder] = useState<string[] | null>(null);
  const [dragId, setDragId] = useState<string | null>(null);
  // Arrow-key moves show at once and are saved together after a short pause
  const keySaveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [keySaveQueued, setKeySaveQueued] = useState(false);
  useEffect(
    () => () => {
      if (keySaveTimer.current) clearTimeout(keySaveTimer.current);
    },
    [],
  );

  const byId = new Map(categories.map((c) => [c.id, c]));
  const useOrder =
    order !== null &&
    order.length === categories.length &&
    order.every((id) => byId.has(id));
  const list = useOrder ? order.map((id) => byId.get(id)!) : categories;

  const move = (id: string, to: number) => {
    const ids = list.map((c) => c.id);
    const from = ids.indexOf(id);
    if (from === -1 || to < 0 || to >= ids.length || from === to) return ids;
    ids.splice(to, 0, ids.splice(from, 1)[0]);
    return ids;
  };

  const saveOrder = (ids: string[]) => {
    setOrder(ids);
    setError(null);
    startTransition(async () => {
      try {
        const result = await saveCategoryOrder(ids);
        if (result.ok) {
          onDone("Category order saved.");
          return;
        }
        setError(result.error ?? "Something went wrong.");
      } catch {
        setError("Something went wrong. Please try again.");
      }
      // Go back to the saved order
      setOrder(null);
    });
  };

  // Icons in use by other categories can't be picked
  const usedSlugs = new Set(
    categories.filter((c) => c.id !== editing?.id).map((c) => c.slug),
  );
  const freeIcon = CATEGORY_ICONS.find(
    (item) => !categories.some((c) => c.slug === item.slug),
  );

  const run = (
    action: () => Promise<{ ok: boolean; error?: string }>,
    message?: string,
    after?: () => void,
  ) => {
    setError(null);
    startTransition(async () => {
      try {
        const result = await action();
        if (!result.ok) {
          setError(result.error ?? "Something went wrong.");
          return;
        }
        after?.();
        if (message) onDone(message);
      } catch {
        setError("Something went wrong. Please try again.");
      }
    });
  };

  const save = () => {
    if (!editing) return;
    run(
      () => saveCategory(editing),
      editing.id ? "Category updated." : "Category added.",
      () => setEditing(null),
    );
  };

  const queueKeySave = (ids: string[]) => {
    setOrder(ids);
    setError(null);
    setKeySaveQueued(true);
    if (keySaveTimer.current) clearTimeout(keySaveTimer.current);
    keySaveTimer.current = setTimeout(() => {
      keySaveTimer.current = null;
      setKeySaveQueued(false);
      saveOrder(ids);
    }, 400);
  };

  const busy = pending || keySaveQueued;

  return (
    <Modal
      open
      onClose={() => !busy && onClose()}
      eyebrow="Map categories"
      title="Manage categories"
      lead="Each category has its own icon on the map."
    >
      <ul className="divide-y divide-line rounded-16 border border-line">
        {list.map((category, index) => {
          const Icon = categoryIcon(category.slug);
          return (
            <li
              key={category.id}
              draggable={!busy}
              onDragStart={(event) => {
                event.dataTransfer.effectAllowed = "move";
                setDragId(category.id);
                setOrder(list.map((c) => c.id));
              }}
              onDragOver={(event) => {
                event.preventDefault();
                if (!dragId || dragId === category.id) return;
                // Swap after the middle of the row to stop flicker
                const from = list.findIndex((c) => c.id === dragId);
                const box = event.currentTarget.getBoundingClientRect();
                const pastMiddle = event.clientY > box.top + box.height / 2;
                if (
                  (from < index && pastMiddle) ||
                  (from > index && !pastMiddle)
                ) {
                  setOrder(move(dragId, index));
                }
              }}
              onDrop={(event) => event.preventDefault()}
              onDragEnd={() => {
                const changed = list.some((c, i) => c.id !== categories[i]?.id);
                setDragId(null);
                if (changed) saveOrder(list.map((c) => c.id));
                else setOrder(null);
              }}
              className={`flex items-center gap-3 bg-white px-3 py-1.5 first:rounded-t-16 last:rounded-b-16 ${
                dragId === category.id ? "opacity-50" : ""
              }`}
            >
              <button
                type="button"
                aria-label={`Reorder ${category.name}. Use the arrow keys.`}
                onKeyDown={(event) => {
                  if (event.key !== "ArrowUp" && event.key !== "ArrowDown") {
                    return;
                  }
                  event.preventDefault();
                  // Not disabled, so focus stays here while saving
                  const to = index + (event.key === "ArrowUp" ? -1 : 1);
                  if (to < 0 || to >= list.length) return;
                  queueKeySave(move(category.id, to));
                }}
                className="grid size-7 shrink-0 cursor-grab place-items-center rounded-10 text-muted hover:bg-ivory hover:text-brown focus-visible:shadow-focus focus-visible:outline-none"
              >
                <GripVertical size={16} aria-hidden="true" />
              </button>
              <span className="grid size-8 shrink-0 place-items-center rounded-full bg-olive text-white">
                <Icon size={15} aria-hidden="true" />
              </span>
              <div className="flex min-w-0 flex-1 items-baseline gap-2">
                <strong className="truncate text-sm font-semibold text-brown">
                  {category.name}
                </strong>
                <span className="shrink-0 text-[13px] text-muted">
                  {category.placeCount} place
                  {category.placeCount === 1 ? "" : "s"}
                </span>
              </div>
              <div className="flex gap-1.5">
                <button
                  type="button"
                  aria-label={`Edit ${category.name}`}
                  disabled={busy}
                  className={iconButtonClass}
                  onClick={() =>
                    setEditing({
                      id: category.id,
                      name: category.name,
                      slug: category.slug,
                    })
                  }
                >
                  <Pencil size={15} aria-hidden="true" />
                </button>
                <button
                  type="button"
                  aria-label={`Delete ${category.name}`}
                  title={
                    category.placeCount
                      ? "Only empty categories can be deleted"
                      : undefined
                  }
                  disabled={busy || category.placeCount > 0}
                  className={`${iconButtonClass} text-coral!`}
                  onClick={() =>
                    run(
                      () => deleteCategory(category.id),
                      "Category deleted.",
                      () => {
                        if (editing?.id === category.id) setEditing(null);
                      },
                    )
                  }
                >
                  <Trash2 size={15} aria-hidden="true" />
                </button>
              </div>
            </li>
          );
        })}
      </ul>

      {editing ? (
        <div className="mt-4 rounded-16 border border-line bg-ivory p-4">
          <label className="block">
            <span className="mb-2 block text-sm font-semibold text-brown">
              {editing.id ? "Category name" : "New category name"}
            </span>
            <Input
              className="min-h-11!"
              value={editing.name}
              maxLength={40}
              onValueChange={(name) => setEditing({ ...editing, name })}
              placeholder="e.g. Dog beaches"
            />
          </label>

          <span className="mt-4 mb-2 block text-sm font-semibold text-brown">
            Icon
          </span>
          <div className="grid grid-cols-5 gap-2">
            {CATEGORY_ICONS.map(({ slug, label, Icon }) => {
              const active = editing.slug === slug;
              const used = usedSlugs.has(slug);
              return (
                <button
                  key={slug}
                  type="button"
                  aria-pressed={active}
                  aria-label={label}
                  title={used ? "Used by another category" : label}
                  disabled={used}
                  onClick={() => setEditing({ ...editing, slug })}
                  className={`grid h-12 place-items-center rounded-12 border transition-colors disabled:cursor-not-allowed disabled:border-line disabled:bg-cream disabled:text-line-strong ${
                    active
                      ? "border-olive bg-olive text-white"
                      : "border-line bg-white text-brown hover:border-beige"
                  }`}
                >
                  <Icon size={20} aria-hidden="true" />
                </button>
              );
            })}
          </div>

          <div className="mt-4 flex justify-end gap-2">
            <Button
              variant="secondary"
              size="sm"
              disabled={busy}
              onClick={() => {
                setEditing(null);
                setError(null);
              }}
            >
              Cancel
            </Button>
            <Button
              size="sm"
              loading={pending}
              disabled={!editing.name.trim()}
              onClick={save}
            >
              {editing.id ? "Save" : "Add category"}
            </Button>
          </div>
        </div>
      ) : (
        <Button
          variant="secondary"
          className="mt-4 w-full"
          disabled={!freeIcon}
          title={freeIcon ? undefined : "All icons are in use"}
          onClick={() =>
            freeIcon && setEditing({ name: "", slug: freeIcon.slug })
          }
        >
          <Plus size={16} aria-hidden="true" />
          Add category
        </Button>
      )}

      {error && (
        <p role="alert" className="mt-3 text-sm text-coral">
          {error}
        </p>
      )}
    </Modal>
  );
}
