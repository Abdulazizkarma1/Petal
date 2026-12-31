import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import Board from "@/components/Board";
export default async function Home() {
  if (!(await cookies()).has("petal-session")) redirect("/login");
  return <Board />;
}
