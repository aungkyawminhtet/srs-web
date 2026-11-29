import { redirect } from "next/navigation";

export default function LessonDetailsRedirect() {
  redirect("/dashboard/schedule");
}
