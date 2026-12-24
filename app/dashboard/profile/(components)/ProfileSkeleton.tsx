import { Skeleton } from "@/components/ui/skeleton";

export function ProfileSkeleton() {
  return (
    <div className="space-y-6 pb-12">
      <Skeleton className="h-9 w-48" />
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <Skeleton className="lg:col-span-4 h-80 rounded-3xl" />
        <Skeleton className="lg:col-span-8 h-96 rounded-3xl" />
      </div>
    </div>
  );
}
