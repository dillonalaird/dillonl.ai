"use client";

import { useEffect, useRef } from "react";
import { mountPainting } from "@/lib/fly/engine";

/**
 * The painted canvas behind a page. With `place` it paints that one scene;
 * without, it moves through all of them as the homepage scrolls.
 */
export default function Painting({ place }: { place?: number }) {
  const holder = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // A fresh canvas per mount: a WebGL context can't be revived once released.
    const canvas = document.createElement("canvas");
    holder.current?.append(canvas);
    const stop = mountPainting(canvas, place ?? null);
    return () => {
      stop();
      canvas.remove();
    };
  }, [place]);

  return <div ref={holder} aria-hidden="true" />;
}
