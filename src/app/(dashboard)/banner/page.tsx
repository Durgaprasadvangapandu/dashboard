import { Metadata } from "next";

import AllBanner from "@/containers/banner";

export const metadata: Metadata = {
  title: "Banner",
};

export default async function BannerPage() {
  return <AllBanner />;
}
