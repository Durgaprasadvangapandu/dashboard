import { Metadata } from "next";

import AllTransactions from "@/containers/transactions";

export const metadata: Metadata = {
  title: "Transactions",
};

export default async function BannerPage() {
  return <AllTransactions />;
}
