import { redirect } from "next/navigation";

import Header from "@/containers/header";
import Sidebar from "@/containers/sidebar";
import Container from "@/components/ui/container";
import { AppContextProvider } from "@/context/App";
import { ApiProvider } from "@/context/ContextApi";

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  if (typeof window !== "undefined") {
    const token = localStorage.getItem("token");
    const userString = localStorage.getItem("user");

    // Check if token and user exist in localStorage
    if (!token || !userString) {
      return redirect("/login");
    }

    try {
      const user = JSON.parse(userString);

      // Optional: Add role-based access control
      // Uncomment and modify as needed for specific role restrictions
      // if (user.role !== 'admin') {
      //   return redirect("/unauthorized");
      // }
    } catch (error) {
      console.error("Error parsing user from localStorage", error);
      return redirect("/login");
    }
  }

  return (
    <AppContextProvider>
      <ApiProvider>
        <div className="flex h-dvh overflow-hidden">
          <Sidebar />

          <div className="w-full relative overflow-y-auto">
            <Header />

            <main className="pt-6 pb-8">
              <Container>{children}</Container>
            </main>
          </div>
        </div>
      </ApiProvider>
    </AppContextProvider>
  );
}
