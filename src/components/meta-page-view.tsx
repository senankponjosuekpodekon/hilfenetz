"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

export function MetaPageView() {
  const pathname = usePathname();
  const firstRender = useRef(true);

  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }

    const fbq = (window as Window & {
      fbq?: (action: string, event: string) => void;
    }).fbq;

    if (
      localStorage.getItem("hn_cookie_consent") === "granted" &&
      typeof fbq === "function"
    ) {
      fbq("track", "PageView");
    }
  }, [pathname]);

  return null;
}