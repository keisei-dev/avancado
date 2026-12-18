"use client";

import { useState, useTransition } from "react";
import Image from "next/image";
import { ChevronDown } from "lucide-react";
import { saveSpot } from "@/app/admin/(protected)/spots/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import { PhotoUpload } from "@/components/ui/photo-upload";
import { Textarea } from "@/components/ui/text-area";
import type { AdminSpot, SpotCategory } from "@/components/admin/spots-board";
import { removePlacePhoto, uploadPlacePhoto } from "@/lib/map/place-photo";

const DESCRIPTION_MAX = 600;

const labelClass = "mb-2 block text-sm font-semibold text-brown";
const hintClass = "mt-1.5 block text-[13px] text-muted";

function Required() {
  return (
    <span className="text-coral" aria-hidden="true">
      {" "}
      *
    </span>
  );
}

export function SpotFormModal({
  spot,
  adminId,
  categories,
  resolveReports = false,
  onClose,
  onSaved,
}: {
  spot: AdminSpot | null;
  adminId: string;
  categories: SpotCategory[];
  resolveReports?: boolean;
  onClose: () => void;
  onSaved: (message: string) => void;
}) {
  const [name, setName] = useState(spot?.name ?? "");
  const [categoryId, setCategoryId] = useState(spot?.category.id ?? "");
  const [categoryMissing, setCategoryMissing] = useState(false);
  const [address, setAddress] = useState(spot?.address ?? "");
  const [openingHours, setOpeningHours] = useState(spot?.openingHours ?? "");
  const [phone, setPhone] = useState(spot?.phone ?? "");
  const [description, setDescription] = useState(spot?.description ?? "");
  const [photo, setPhoto] = useState<File | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  const close = () => {
    if (!pending) onClose();
  };

  const save = () => {
    setCategoryMissing(!categoryId);
    if (!name.trim() || !categoryId || !address.trim() || !description.trim()) {
      setError("Spot name, category, address and description are required.");
      return;
    }
    startTransition(async () => {
      let photoPath = "";
      if (photo) {
        try {
          photoPath = await uploadPlacePhoto(adminId, photo);
        } catch {
          setError(
            "Photo upload failed. Please choose a JPG or PNG photo and try again.",
          );
          return;
        }
      }
      const result = await saveSpot({
        id: spot?.id,
        name,
        categoryId,
        address,
        openingHours,
        phone,
        description,
        resolveReports,
        photoPath: photoPath || undefined,
      });
      if (!result.ok) {
        if (photoPath) await removePlacePhoto(photoPath);
        setError(result.error);
        return;
      }
      onSaved(spot ? "Spot updated." : "Spot added to the map.");
    });
  };

  return (
    <Modal
      open
      onClose={close}
      size="wide"
      eyebrow={spot ? "Edit place" : "New place"}
      title={spot ? "Update spot details" : "Add a pet-friendly spot"}
      footer={
        <>
          <Button variant="secondary" onClick={close} disabled={pending}>
            Cancel
          </Button>
          <Button loading={pending} onClick={save}>
            {spot ? "Save changes" : "Add spot"}
          </Button>
        </>
      }
    >
      <div className="-mx-3 grid max-h-[calc(100dvh-280px)] gap-x-5 gap-y-4 overflow-y-auto px-3 py-1 sm:grid-cols-2">
        <label className="block">
          <span className={labelClass}>
            Spot name
            <Required />
          </span>
          <Input
            className="min-h-11!"
            value={name}
            onValueChange={(v) => {
              setName(v);
              setError(null);
            }}
            placeholder="e.g. Spanish Banks Off-Leash"
          />
        </label>

        <label className="block">
          <span className={labelClass}>
            Category
            <Required />
          </span>
          <span className="relative block">
            <select
              value={categoryId}
              onChange={(event) => {
                setCategoryId(event.target.value);
                setCategoryMissing(false);
                setError(null);
              }}
              aria-invalid={categoryMissing || undefined}
              className={`min-h-11 w-full appearance-none rounded-12 border bg-white px-4 pr-10 text-[15px] outline-none focus:border-olive focus:shadow-focus ${
                categoryMissing ? "border-coral" : "border-line"
              } ${categoryId ? "text-brown" : "text-placeholder"}`}
            >
              <option value="" disabled>
                Choose a category
              </option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
            <ChevronDown
              size={18}
              className="pointer-events-none absolute top-1/2 right-4 -translate-y-1/2 text-brown"
              aria-hidden="true"
            />
          </span>
          {categoryMissing && (
            <span className="mt-1.5 block text-[13px] text-coral">
              Choose a category.
            </span>
          )}
        </label>

        <div className="sm:col-span-2">
          <label className="block">
            <span className={labelClass}>
              Address
              <Required />
            </span>
            <Input
              className="min-h-11!"
              value={address}
              onValueChange={(v) => {
                setAddress(v);
                setError(null);
              }}
              placeholder="Street address, Vancouver, BC"
            />
          </label>
          <span className={hintClass}>
            The map pin is placed from this address.
          </span>
        </div>

        <label className="block">
          <span className={labelClass}>Opening hours</span>
          <Input
            className="min-h-11!"
            value={openingHours}
            onValueChange={setOpeningHours}
            placeholder="e.g. Open 6 AM – 10 PM"
          />
          <span className={hintClass}>
            Optional. Hidden on the place page when empty.
          </span>
        </label>

        <label className="block">
          <span className={labelClass}>Phone</span>
          <Input
            className="min-h-11!"
            type="tel"
            value={phone}
            onValueChange={setPhone}
            placeholder="e.g. 604-555-0123"
          />
          <span className={hintClass}>Optional. Shown on the place page.</span>
        </label>

        <label className="block sm:col-span-2">
          <span className={labelClass}>
            Description
            <Required />
          </span>
          <Textarea
            value={description}
            onValueChange={(v) => {
              setDescription(v);
              setError(null);
            }}
            rows={4}
            maxLength={DESCRIPTION_MAX}
            placeholder="What makes it pet-friendly? Off-leash rules, water bowls, patio, parking…"
          />
          <span className="mt-1.5 block text-right text-[13px] text-muted">
            {description.length}/{DESCRIPTION_MAX}
          </span>
        </label>

        <div className="sm:col-span-2">
          <span className={labelClass}>Photo</span>
          {spot?.imageUrl && !photo && (
            <div className="mb-3 flex items-center gap-3 text-[13px] text-muted">
              <span className="relative size-14 shrink-0 overflow-hidden rounded-12 bg-cream">
                <Image
                  src={spot.imageUrl}
                  alt=""
                  fill
                  sizes="56px"
                  className="object-cover"
                />
              </span>
              Current photo. Pick a new one below to replace it.
            </div>
          )}
          <PhotoUpload
            value={photo}
            onChange={setPhoto}
            label={spot?.imageUrl ? "Replace photo" : "Choose a photo"}
            hint="JPG or PNG, up to 5 MB"
          />
        </div>
      </div>

      {error && (
        <p role="alert" className="mt-3 text-sm text-coral">
          {error}
        </p>
      )}
    </Modal>
  );
}
