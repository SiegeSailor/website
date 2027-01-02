import type { Viewport } from "next";

import { globalViewport } from "@/settings/heads";
import { createPageTitle } from "@/helpers/utility";
import { getSite } from "@/settings/content";
import Message from "@/components/Message";
import TextRoute from "@/components/TextRoute";

export const viewport: Viewport = globalViewport;

// TODO: Export `metadata` once https://github.com/vercel/next.js/issues/45620 is
//       resolved. It does not work here and is not inherited, so the title is
//       rendered as a `<title />` below, from content like every other route's.
export default async function () {
  const { site } = await getSite();

  return (
    <>
      <title>{createPageTitle(site.title, "Not Found")}</title>

      <Message
        label={
          <>
            404 · <TextRoute />
          </>
        }
        title="Article not found"
        description="This article couldn’t be found. Double-check the address or go back to the articles."
      />
    </>
  );
}
