"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { gallery } from "@/data/portfolio";
import { Card } from "@/components/ui/Card";
import { SectionTitle } from "@/components/ui/SectionTitle";

export function Gallery() {
  const trackRef = useRef<HTMLUListElement>(null);
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(true);

  const updateButtons = useCallback(() => {
    const track = trackRef.current;
    if (!track) return;
    const maxScroll = track.scrollWidth - track.clientWidth;
    setCanPrev(track.scrollLeft > 4);
    setCanNext(track.scrollLeft < maxScroll - 4);
  }, []);

  useEffect(() => {
    updateButtons();
    window.addEventListener("resize", updateButtons);
    return () => window.removeEventListener("resize", updateButtons);
  }, [updateButtons]);

  // Wheel, drag release and arrow clicks all ease toward one target, so the
  // track glides instead of jumping a whole wheel notch at a time.
  const target = useRef(0);
  const frame = useRef(0);

  const animateTo = useCallback((left: number) => {
    const track = trackRef.current;
    if (!track) return;
    const maxScroll = track.scrollWidth - track.clientWidth;
    target.current = Math.max(0, Math.min(maxScroll, left));
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      track.scrollLeft = target.current;
      return;
    }
    if (frame.current) return;
    const step = () => {
      const distance = target.current - track.scrollLeft;
      if (Math.abs(distance) < 0.5) {
        track.scrollLeft = target.current;
        frame.current = 0;
        return;
      }
      track.scrollLeft += distance * 0.18;
      frame.current = requestAnimationFrame(step);
    };
    frame.current = requestAnimationFrame(step);
  }, []);

  const stopAnimation = useCallback(() => {
    cancelAnimationFrame(frame.current);
    frame.current = 0;
  }, []);

  useEffect(() => stopAnimation, [stopAnimation]);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    // Turn a vertical mouse wheel into sideways travel. Sideways trackpad
    // swipes are already smooth, so they are left to the browser. React's
    // onWheel is passive, so preventDefault only works on a listener bound here.
    function onWheel(event: WheelEvent) {
      if (!track || event.ctrlKey) return;
      if (Math.abs(event.deltaX) >= Math.abs(event.deltaY)) return;
      const delta = event.deltaMode === 1 ? event.deltaY * 16 : event.deltaY;
      if (!delta) return;
      const from = frame.current ? target.current : track.scrollLeft;
      const maxScroll = track.scrollWidth - track.clientWidth;
      // At either end, hand the wheel back to the page.
      const atStart = delta < 0 && from <= 0;
      const atEnd = delta > 0 && from >= maxScroll - 1;
      if (atStart || atEnd) return;
      event.preventDefault();
      animateTo(from + delta);
    }
    track.addEventListener("wheel", onWheel, { passive: false });
    return () => track.removeEventListener("wheel", onWheel);
  }, [animateTo]);

  // Click-and-drag panning for mouse users; touch already scrolls natively.
  const drag = useRef<{
    x: number;
    left: number;
    lastX: number;
    lastTime: number;
    velocity: number;
  } | null>(null);

  function startDrag(e: React.PointerEvent<HTMLUListElement>) {
    const track = trackRef.current;
    if (!track || e.pointerType === "touch") return;
    stopAnimation();
    drag.current = {
      x: e.clientX,
      left: track.scrollLeft,
      lastX: e.clientX,
      lastTime: e.timeStamp,
      velocity: 0,
    };
    track.setPointerCapture(e.pointerId);
  }

  function moveDrag(e: React.PointerEvent<HTMLUListElement>) {
    const track = trackRef.current;
    const d = drag.current;
    if (!track || !d) return;
    track.scrollLeft = d.left - (e.clientX - d.x);
    const elapsed = e.timeStamp - d.lastTime;
    if (elapsed > 0) {
      // Smooth the pointer speed so one jittery event can't fling the track.
      const speed = (e.clientX - d.lastX) / elapsed;
      d.velocity = d.velocity * 0.6 + speed * 0.4;
    }
    d.lastX = e.clientX;
    d.lastTime = e.timeStamp;
  }

  function endDrag(e: React.PointerEvent<HTMLUListElement>) {
    const track = trackRef.current;
    const d = drag.current;
    if (!track || !d) return;
    drag.current = null;
    track.releasePointerCapture(e.pointerId);
    // Glide on in the direction of the throw, unless the pointer had paused.
    const stale = e.timeStamp - d.lastTime > 80;
    if (!stale && Math.abs(d.velocity) > 0.1) {
      animateTo(track.scrollLeft - d.velocity * 250);
    }
  }

  function scrollByCard(direction: 1 | -1) {
    const track = trackRef.current;
    if (!track) return;
    const card = track.querySelector<HTMLElement>("li");
    const step = card ? card.offsetWidth + 16 : track.clientWidth * 0.8;
    const from = frame.current ? target.current : track.scrollLeft;
    animateTo(from + direction * step);
  }

  const arrowClass =
    "inline-flex size-10 items-center justify-center rounded-xl border border-border bg-surface text-text transition-colors hover:border-primary hover:text-primary disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:border-border disabled:hover:text-text";

  return (
    <Card as="section" aria-labelledby="gallery-title">
      <div className="flex items-center justify-between">
        <SectionTitle id="gallery-title">Gallery</SectionTitle>
        <div className="mb-4 flex gap-2">
          <button
            type="button"
            onClick={() => scrollByCard(-1)}
            disabled={!canPrev}
            aria-label="Scroll gallery left"
            className={arrowClass}
          >
            <ChevronLeft className="size-5" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => scrollByCard(1)}
            disabled={!canNext}
            aria-label="Scroll gallery right"
            className={arrowClass}
          >
            <ChevronRight className="size-5" aria-hidden="true" />
          </button>
        </div>
      </div>

      <ul
        ref={trackRef}
        onScroll={updateButtons}
        onPointerDown={startDrag}
        onPointerMove={moveDrag}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        className="scrollbar-none -mx-1 flex cursor-grab gap-4 overscroll-x-contain pointer-coarse:snap-x pointer-coarse:snap-proximity overflow-x-auto px-1 pb-1 select-none active:cursor-grabbing"
      >
        {gallery.map((image, i) => (
          <li
            key={image.src}
            className="relative aspect-[4/3] w-[85%] shrink-0 pointer-coarse:snap-start overflow-hidden rounded-xl border border-border bg-surface-muted sm:w-[60%] md:w-[45%] lg:w-[38%]"
          >
            <Image
              src={image.src}
              alt={image.alt}
              fill
              sizes="(max-width: 640px) 85vw, (max-width: 768px) 60vw, (max-width: 1024px) 45vw, 400px"
              loading={i === 0 ? "eager" : "lazy"}
              draggable={false}
              className="object-cover"
            />
          </li>
        ))}
      </ul>
    </Card>
  );
}
