import { Metadata } from "next";

import Customers from "@/containers/seller-request";

export const metadata: Metadata = {
  title: "Seller-Requests",
};

export default async function CustomersPage() {
  return <Customers />;
}
