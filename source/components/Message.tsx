import type { ReactNode } from "react";
import NextLink from "next/link";

import { ROUTE_HOME } from "@/settings/constant";

export default function ({
  label,
  title,
  description,
  children,
  onLeave,
}: Readonly<{
  label: ReactNode;
  title: string;
  description: string;
  children?: ReactNode;
  onLeave?: () => void;
}>) {
  return (
    <section className="py-2 wrap-anywhere">
      <p className="font-mono text-tiny text-default-500">{label}</p>
      <h1 className="mt-3 text-2xl sm:text-[1.7rem] font-medium leading-snug tracking-tight text-balance">
        {title}
      </h1>
      <p className="mt-3 text-default-500 leading-relaxed">{description}</p>
      <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-3">
        {children}
        <NextLink
          href={ROUTE_HOME}
          onClick={onLeave}
          className="font-mono text-tiny text-default-500 hover:text-foreground transition-colors"
        >
          ← Articles
        </NextLink>
      </div>
    </section>
  );
}
