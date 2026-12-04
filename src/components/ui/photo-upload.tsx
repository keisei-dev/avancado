"use client";

// UI library (P3): PhotoUpload
/**
 * Pick a photo, show a preview, remove it. Image types only.
 * Used by post composer, pet form, reviews, verification.
 *
 *   const [photo, setPhoto] = useState<File | null>(null);
 *   <PhotoUpload value={photo} onChange={setPhoto} />
 *
 * Optional crop: pass `aspect` and the user frames the photo first.
 *   <PhotoUpload value={photo} onChange={setPhoto} aspect={1} />  // square
 * Without `aspect` it works exactly as before (no cropping).
 */

import { useMemo, useState } from "react";
import { Camera, X } from "lucide-react";
import { PhotoCropper } from "./photo-cropper";

export type PhotoUploadProps = {
  value: File | null;
  onChange: (file: File | null) => void;
  label?: string;
  hint?: string;
  outputSize?: { width: number; height: number };
  accept?: string;
  validate?: (file: File) => string | null;
  onError?: (message: string) => void;
  onCroppingChange?: (cropping: boolean) => void;
  aspect?: number; // crop shape, e.g. 1 = square, 4 / 3. Leave out = no cropping
};

export function PhotoUpload({
  value,
  onChange,
  label = "Add a photo",
  hint = "JPG or PNG",
  aspect,
  outputSize,
  accept = "image/*",
  validate,
  onError,
  onCroppingChange,
}: PhotoUploadProps) {
  // Make a preview link only when the file changes
  const preview = useMemo(
    () => (value ? URL.createObjectURL(value) : null),
    [value],
  );

  // A photo the user picked that still needs cropping (only when `aspect` is set)
  const [picked, setPicked] = useState<File | null>(null);

  // Remove or replace the photo. Also deletes the old preview link (saves memory).
  function change(file: File | null) {
    if (preview) URL.revokeObjectURL(preview);
    onChange(file);
  }

  // Cropping: show the cropper until the user clicks "Use photo" or "Cancel"
  if (picked && aspect) {
    return (
      <PhotoCropper
        file={picked}
        aspect={aspect}
        outputSize={outputSize}
        onDone={(cropped) => {
          setPicked(null);
          onCroppingChange?.(false);
          change(cropped);
        }}
        onCancel={() => {
          setPicked(null);
          onCroppingChange?.(false);
        }}
      />
    );
  }

  // With a photo: show it with a remove (×) button
  if (preview) {
    return (
      <div className="relative overflow-hidden rounded-16 border border-line">
        <img
          src={preview}
          alt="Selected photo"
          className="h-48 w-full object-cover"
        />
        <button
          type="button"
          onClick={() => change(null)}
          aria-label="Remove photo"
          className="absolute top-2 right-2 grid size-8 place-items-center rounded-full bg-white text-brown shadow-card hover:text-coral"
        >
          <X size={16} />
        </button>
      </div>
    );
  }

  // Empty: dashed box. The real file input covers the whole box, invisible.
  return (
    <label className="relative grid min-h-[150px] cursor-pointer place-items-center content-center gap-1 rounded-16 border-[1.5px] border-dashed border-line-strong bg-ivory p-6 text-center text-olive-dark hover:border-olive hover:bg-sage-faint">
      <Camera size={26} aria-hidden="true" />
      <span className="mt-1.5 text-sm font-semibold text-brown">{label}</span>
      <span className="text-[13px] text-muted">{hint}</span>
      <input
        type="file"
        accept={accept}
        onChange={(event) => {
          const file = event.target.files?.[0] ?? null;
          event.target.value = "";
          if (!file) return;
          const error = validate?.(file);
          if (error) {
            onError?.(error);
            return;
          }
          onError?.("");
          if (aspect) {
            setPicked(file);
            onCroppingChange?.(true);
          } else change(file);
        }}
        className="absolute inset-0 cursor-pointer opacity-0"
      />
    </label>
  );
}
