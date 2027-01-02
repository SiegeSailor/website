import type { Metadata, Viewport } from "next";

import { createGlobalMetadata, globalViewport } from "@/settings/heads";
import { createPageTitle } from "@/helpers/utility";
import { getSite } from "@/settings/content";
import Layout from "@/app/layout";
import Message from "@/components/Message";
import TextRoute from "@/components/TextRoute";

export async function generateMetadata(): Promise<Metadata> {
  const { site } = await getSite();
  return {
    ...createGlobalMetadata(site),
    title: createPageTitle(site.title, "Not Found"),
  };
}

export const viewport: Viewport = globalViewport;

// Next.js renders this file outside the root layout, so it brings the layout in.
export default function () {
  return (
    <Layout>
      <Message
        label={
          <>
            404 · <TextRoute />
          </>
        }
        title="Page not found"
        description="This page couldn’t be found. Double-check the address or go back to the articles."
      />
    </Layout>
  );
}
