"use client";

import { useEffect, useState } from "react";

const CONSENT_KEY = "hn_cookie_consent";

type ConsentValue = "granted" | "denied";

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
  }
}

function getConsent(): ConsentValue | null {
  if (typeof window === "undefined") return null;
  const v = localStorage.getItem(CONSENT_KEY);
  if (v === "granted" || v === "denied") return v;
  return null;
}

function updateConsent(value: ConsentValue) {
  if (typeof window === "undefined" || typeof window.gtag !== "function") return;
  window.gtag("consent", "update", {
    ad_storage: value,
    ad_user_data: value,
    ad_personalization: value,
    analytics_storage: value,
  });
}

/**
 * Client-side only: reads the existing consent choice and updates the
 * gtag consent state. Also reacts to future consent changes from the banner.
 */
export function ConsentUpdater() {
  useEffect(() => {
    const consent = getConsent();
    if (consent) updateConsent(consent);

    function onChange(event: Event) {
      const detail = (event as CustomEvent).detail as ConsentValue | undefined;
      if (detail) updateConsent(detail);
    }
    window.addEventListener("cookieConsentChanged", onChange);
    return () => window.removeEventListener("cookieConsentChanged", onChange);
  }, []);

  return null;
}

export function CookieBanner({
  labels,
}: {
  labels: {
    title: string;
    description: string;
    accept: string;
    reject: string;
  };
}) {
  const [visible, setVisible] = useState(() =>
    typeof window === "undefined" ? false : getConsent() === null
  );

  function setConsent(value: ConsentValue) {
    localStorage.setItem(CONSENT_KEY, value);
    setVisible(false);
    window.dispatchEvent(new CustomEvent("cookieConsentChanged", { detail: value }));
  }

  if (!visible) return null;

  return (
    <div
      role="dialog"
      aria-live="polite"
      className="fixed inset-x-0 bottom-0 z-50 border-t border-border bg-surface p-4 shadow-[0_-4px_20px_rgba(0,0,0,0.08)] md:p-5"
    >
      <div className="mx-auto flex max-w-6xl flex-col items-center gap-4 md:flex-row md:justify-between">
        <div className="text-sm md:pr-6">
          <p className="font-semibold text-ink">{labels.title}</p>
          <p className="mt-1 text-muted">{labels.description}</p>
        </div>
        <div className="flex shrink-0 gap-3">
          <button
            type="button"
            onClick={() => setConsent("denied")}
            className="rounded-xl px-4 py-2.5 text-sm font-medium text-muted transition-colors hover:bg-background"
          >
            {labels.reject}
          </button>
          <button
            type="button"
            onClick={() => setConsent("granted")}
            className="rounded-xl bg-accent px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-accent-dark"
          >
            {labels.accept}
          </button>
        </div>
      </div>
    </div>
  );
}
