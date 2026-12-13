"use client";

import { useCallback } from "react";

function canScroll(el: Element, deltaY: number): boolean {
  const { overflowY } = getComputedStyle(el);
  if (overflowY !== "auto" && overflowY !== "scroll") return false;
  return deltaY > 0
    ? el.scrollTop + el.clientHeight < el.scrollHeight - 1
    : el.scrollTop > 0;
}

/**
 * Callback ref that keeps mouse-wheel scrolling inside an element: a wheel
 * over it scrolls the nearest scrollable area under the pointer, and never
 * the page behind it, even at the end of a list or over a part that can't
 * scroll. Pinch-zoom (ctrl+wheel) and horizontal scrolling pass through.
 *
 * Touch scrolling is not handled here; lock the page for that instead.
 */
export function useContainWheel<T extends HTMLElement>() {
  return useCallback((node: T | null) => {
    if (!node) return;

    const onWheel = (event: WheelEvent) => {
      if (event.ctrlKey || Math.abs(event.deltaX) > Math.abs(event.deltaY)) {
        return;
      }
      for (
        let el = event.target instanceof Element ? event.target : null;
        el && el !== node;
        el = el.parentElement
      ) {
        if (canScroll(el, event.deltaY)) return;
      }
      event.preventDefault();
    };

    // Not passive: preventDefault is what stops the page from scrolling.
    node.addEventListener("wheel", onWheel, { passive: false });
    return () => node.removeEventListener("wheel", onWheel);
  }, []);
}
