import { STUDENT_PROFILE_COPY } from "@/constants/dashboard/profile";

export function ProfileHeader() {
  return (
    <div className="flex items-center justify-between gap-4">
      <h1 className="text-2xl sm:text-3xl font-black text-[#0B1E2B] tracking-tight font-display">
        {STUDENT_PROFILE_COPY.title}
      </h1>
    </div>
  );
}
