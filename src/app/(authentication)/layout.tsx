import { redirect } from "next/navigation";

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  if (typeof window !== "undefined") {
    const token = localStorage.getItem("token");
    const userString = localStorage.getItem("user");
    console.log(token);

    if (token && userString) {
      try {
        const user = JSON.parse(userString);

        if (user.role === "admin") {
          redirect("/");
        }
      } catch (error) {
        console.error("Error parsing user from localStorage", error);
      }
    }
  }

  return <main>{children}</main>;
}
