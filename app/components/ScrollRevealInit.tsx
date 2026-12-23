"use client";

import { useEffect } from "react";
import { useScrollReveal } from "@/lib/useScrollReveal";

export default function ScrollRevealInit({ locale }: { locale: string }) {
  useScrollReveal(locale);
  useEffect(() => {
    const sky = document.querySelector(".stars-background");
    if (!sky || !window.IntersectionObserver) return;
    const visibility = new IntersectionObserver(([entry]) => {
      sky.classList.toggle("paused", !entry.isIntersecting);
    });
    visibility.observe(sky);
    return () => visibility.disconnect();
  }, []);
  useEffect(() => {
    const header = document.querySelector("header");
    if (!header || !window.ResizeObserver) return;
    const style = document.documentElement.style;
    const observer = new ResizeObserver(() => {
      style.setProperty("--header-height", `${header.offsetHeight + 8}px`);
    });
    observer.observe(header);
    return () => {
      observer.disconnect();
      style.removeProperty("--header-height");
    };
  }, []);
  return null;
}
