"use client";

import { usePathname } from "next/navigation";
import { useIsSSR } from "@react-aria/ssr";

// The export prerenders 1 not-found page for every address, so the real path is
// only known in the browser.
export default function () {
  const pathname = usePathname();
  const isSSR = useIsSSR();
  return <span className="font-mono">{isSSR ? null : pathname}</span>;
}
