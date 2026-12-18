"use client";

import { useEffect, useState } from "react";
import Cropper, { type Area } from "react-easy-crop";
import { buttonClass } from "@/components/ui/button";

type PhotoCropperProps = {
  file: File; // the photo the user picked
  outputSize?: { width: number; height: number };
  aspect: number; // shape: 1 = square, 4 / 3, 5 / 4…
  onDone: (cropped: File) => void; // gives back a NEW, cropped File
  onCancel: () => void;
};

export function PhotoCropper({
  file,
  aspect,
  outputSize,
  onDone,
  onCancel,
}: PhotoCropperProps) {
  const [src, setSrc] = useState("");
  const [crop, setCrop] = useState({ x: 0, y: 0 }); // where the photo is dragged to
  const [zoom, setZoom] = useState(1); // how much it is zoomed
  const [area, setArea] = useState<Area | null>(null); // the chosen part, in real pixels

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    // Each effect setup owns its URL, including Strict Mode's second setup.
    const url = URL.createObjectURL(file);
    // Publish the browser resource created by this effect to the cropper.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setSrc(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  async function save() {
    if (!area || saving) return;
    setSaving(true);
    setError("");
    try {
      onDone(await cropToFile(src, area, outputSize));
    } catch {
      setError("Photo could not be processed. Please try another image.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="flex flex-col gap-3">
      {/* The cropper needs a box with a height and "relative" */}
      <div className="relative h-80 overflow-hidden rounded-16 bg-brown">
        {src && (
          <Cropper
            image={src}
            crop={crop}
            zoom={zoom}
            aspect={aspect}
            onCropChange={setCrop}
            onZoomChange={setZoom}
            onCropComplete={(_, pixels) => setArea(pixels)}
          />
        )}
      </div>

      <input
        type="range"
        min={1}
        max={3}
        step={0.1}
        value={zoom}
        onChange={(event) => setZoom(Number(event.target.value))}
        aria-label="Zoom"
      />

      {error && (
        <p role="alert" className="text-sm text-coral">
          {error}
        </p>
      )}
      <div className="flex justify-end gap-2">
        <button
          type="button"
          className={buttonClass({ variant: "secondary" })}
          onClick={onCancel}
          disabled={saving}
        >
          Cancel
        </button>
        <button
          type="button"
          className={buttonClass({})}
          onClick={save}
          disabled={!area || saving}
        >
          Use photo
        </button>
      </div>
    </div>
  );
}

async function cropToFile(
  src: string,
  area: Area,
  outputSize?: { width: number; height: number },
): Promise<File> {
  const img = new Image();
  img.src = src;
  await img.decode(); // wait until the photo is loaded

  const canvas = document.createElement("canvas");
  canvas.width = outputSize?.width ?? area.width;
  canvas.height = outputSize?.height ?? area.height;
  canvas.getContext("2d")!.drawImage(
    img,
    area.x,
    area.y,
    area.width,
    area.height, // which part of the original
    0,
    0,
    canvas.width,
    canvas.height, // where to draw it
  );

  const blob = await new Promise<Blob>((resolve, reject) =>
    canvas.toBlob(
      (b) => (b ? resolve(b) : reject(new Error("Image encoding failed"))),
      "image/jpeg",
      0.9,
    ),
  );
  return new File([blob], "photo.jpg", { type: "image/jpeg" });
}
