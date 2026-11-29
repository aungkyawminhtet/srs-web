import { redirect } from "next/navigation";

export default function AssignmentDetailsRedirect() {
  redirect("/dashboard/assignments");
}
