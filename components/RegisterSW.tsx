"use client";

import { useEffect } from "react";

/** Registers the service worker that makes the reader installable
 *  and gives it an offline shell. Production only; renders nothing. */
export default function RegisterSW() {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production") return;
    if (!("serviceWorker" in navigator)) return;
    /* When a new worker takes over (e.g. a shelf change shipped),
       reload once so an already-open phone/TV tab stops serving
       the old cached page. First install has no controller, so
       no reload then. */
    const hadController = !!navigator.serviceWorker.controller;
    let reloading = false;
    navigator.serviceWorker.addEventListener("controllerchange", () => {
      if (!hadController || reloading) return;
      reloading = true;
      window.location.reload();
    });
    navigator.serviceWorker
      .register("/sw.js")
      .then((reg) => reg.update())
      .catch(() => {
        /* Install support is a kindness, never a requirement —
           the reader works exactly the same without it. */
      });
  }, []);
  return null;
}
