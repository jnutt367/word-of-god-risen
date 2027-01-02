import type { Metadata } from "next";
import TvModerate from "@/components/TvModerate";

/* Private, unlinked, unindexed: Jason the regulator reviews held
   comments and private prayer requests here (Jan 1, 2027). */
export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Jesus TV review door",
  robots: { index: false, follow: false },
};

export default function Page() {
  return <TvModerate />;
}
