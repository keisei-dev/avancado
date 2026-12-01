"use client";

import { useState } from "react";
import Cropper, { type Area } from "react-easy-crop";
import { buttonClass } from "@/components/ui/button";

type PhotoCropperProps = {
  file: File; // the photo the user picked
  aspect: number; // shape: 1 = square, 4 / 3, 5 / 4…
  onDone: (cropped: File) => void; // gives back a NEW, cropped File
  onCancel: () => void;
};

export function PhotoCropper({
  file,
  aspect,
  onDone,
  onCancel,
}: PhotoCropperProps) {
  const [src] = useState(() => URL.createObjectURL(file)); // preview link for the picked photo
  const [crop, setCrop] = useState({ x: 0, y: 0 }); // where the photo is dragged to
  const [zoom, setZoom] = useState(1); // how much it is zoomed
  const [area, setArea] = useState<Area | null>(null); // the chosen part, in real pixels

  async function save() {
    if (!area) return;
    onDone(await cropToFile(src, area));
  }

  return (
    <div className="flex flex-col gap-3">
      {/* The cropper needs a box with a height and "relative" */}
      <div className="relative h-80 overflow-hidden rounded-16 bg-brown">
        <Cropper
          image={src}
          crop={crop}
          zoom={zoom}
          aspect={aspect}
          onCropChange={setCrop}
          onZoomChange={setZoom}
          onCropComplete={(_, pixels) => setArea(pixels)}
        />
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

      <div className="flex justify-end gap-2">
        <button
          type="button"
          className={buttonClass({ variant: "secondary" })}
          onClick={onCancel}
        >
          Cancel
        </button>
        <button type="button" className={buttonClass({})} onClick={save}>
          Use photo
        </button>
      </div>
    </div>
  );
}

async function cropToFile(src: string, area: Area): Promise<File> {
  const img = new Image();
  img.src = src;
  await img.decode(); // wait until the photo is loaded

  const canvas = document.createElement("canvas");
  canvas.width = area.width;
  canvas.height = area.height;
  canvas.getContext("2d")!.drawImage(
    img,
    area.x,
    area.y,
    area.width,
    area.height, // which part of the original
    0,
    0,
    area.width,
    area.height, // where to draw it
  );

  const blob = await new Promise<Blob>((resolve) =>
    canvas.toBlob((b) => resolve(b!), "image/jpeg", 0.9),
  );
  return new File([blob], "photo.jpg", { type: "image/jpeg" });
}
