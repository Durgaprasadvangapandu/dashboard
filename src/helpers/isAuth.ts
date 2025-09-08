import { cookies } from "next/headers";
import jwt from "jsonwebtoken";

export default async function isAuth(): Promise<boolean> {
  const cookieStore = cookies();
  const token = cookieStore.get("token")?.value;

  console.log("Token from cookies:", token);

  if (!token) return false;

  try {
    jwt.verify(token, process.env.JWT_SECRET!);
    return true;
  } catch (error) {
    console.error("JWT verification failed:", error);
    return false;
  }
}
