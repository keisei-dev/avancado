"use client";

import { Children, useRef, useState, type ReactNode } from "react";

// Shows one pet card at a time. Swipe or use the dots.
export function PetSwitcher({
  names,
  children,
}: {
  names: string[];
  children: ReactNode;
}) {
  const slides = Children.toArray(children);
  const trackRef = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);

  if (slides.length <= 1) return <>{slides}</>;

  const show = (i: number) => {
    trackRef.current?.children[i]?.scrollIntoView({
      behavior: "smooth",
      block: "nearest",
      inline: "start",
    });
  };

  return (
    <div>
      <div
        ref={trackRef}
        onScroll={(event) => {
          const track = event.currentTarget;
          const step =
            (track.firstElementChild?.clientWidth ?? track.clientWidth) + 12;
          setIndex(Math.round(track.scrollLeft / step));
        }}
        className="-my-1 flex snap-x snap-mandatory gap-3 overflow-x-auto py-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {slides.map((slide, i) => (
          // snap-always: one card per swipe, so the middle one isn't skipped
          <div key={i} className="w-full shrink-0 snap-start snap-always">
            {slide}
          </div>
        ))}
      </div>

      <div className="mt-3 flex justify-center gap-1.5">
        {names.map((name, i) => (
          <button
            key={name + i}
            type="button"
            aria-label={`Show ${name}`}
            aria-current={i === index}
            onClick={() => show(i)}
            className={`h-2 rounded-full transition-all ${
              i === index ? "w-5 bg-olive" : "w-2 bg-line-strong hover:bg-beige"
            }`}
          />
        ))}
      </div>
    </div>
  );
}
