import { redirect } from "next/navigation";

import { ROUTE_HOME } from "@/settings/constant";

// CloudFront redirects `/blog` before this page is reached; it covers local
// development, which has no CloudFront.
export default function () {
  redirect(ROUTE_HOME);
}
