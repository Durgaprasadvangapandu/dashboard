import { Metadata } from "next";

import Products from "@/containers/product-approve";

export const metadata: Metadata = {
  title: "Products - Approval",
};

export default async function ProductsPage() {
  return <Products />;
}
