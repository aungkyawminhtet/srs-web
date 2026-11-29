"use client";

import React from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, AlertCircle } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { useAssignmentDetailQuery } from "@/hooks/api";

export default function AssignmentDetailPage() {
  const params = useParams();
  const assignmentId = (params?.id as string) || "";
  const { data: assignment, isLoading } = useAssignmentDetailQuery(assignmentId);

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-9 w-56" />
        <Skeleton className="h-36 w-full rounded-2xl" />
      </div>
    );
  }

  if (!assignment) {
    return (
      <div className="bg-white rounded-3xl p-8 border border-slate-200 text-center max-w-md mx-auto my-12 space-y-4">
        <AlertCircle className="w-8 h-8 text-slate-400 mx-auto" />
        <h2 className="text-lg font-bold text-slate-800">Assignment Not Found</h2>
        <Link
          href="/instructor/assignments"
          className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#0A5C4C] text-white text-xs font-bold rounded-xl"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Assignments</span>
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-12 font-sans">
      <div className="flex items-center gap-3">
        <Link
          href="/instructor/assignments"
          className="p-2 rounded-xl bg-white border border-slate-200 text-slate-600 hover:text-slate-900"
        >
          <ArrowLeft className="w-4 h-4" />
        </Link>
        <h1 className="text-2xl sm:text-3xl font-black text-[#0B1E2B] tracking-tight font-display">
          {assignment.title}
        </h1>
      </div>

      <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-2xs space-y-4 text-xs">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="outline" className="bg-emerald-50 text-emerald-800 border-emerald-200">
            {assignment.courseTitle || assignment.course}
          </Badge>
          <span className="text-slate-500">Due: {assignment.dueDate}</span>
        </div>

        {(assignment.description || assignment.meta) && (
          <p className="text-sm text-slate-700 leading-relaxed">
            {assignment.description || assignment.meta}
          </p>
        )}

        <div className="pt-4 border-t border-slate-100 space-y-2">
          <h2 className="text-xs font-bold uppercase tracking-wider text-slate-400">
            Submissions ({assignment.submissions?.length ?? 0})
          </h2>
          {assignment.submissions && assignment.submissions.length > 0 ? (
            assignment.submissions.map((sub, i) => (
              <div
                key={i}
                className="p-3.5 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-between gap-4"
              >
                <div className="space-y-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-slate-900">{sub.studentName}</span>
                    {sub.score && (
                      <Badge variant="outline" className="bg-white text-emerald-700">
                        {sub.score}
                      </Badge>
                    )}
                  </div>
                  {sub.notes && <p className="text-slate-600 truncate">{sub.notes}</p>}
                </div>
                <Link
                  href={`/instructor/assignments/${assignment._id}/submissions/${i}`}
                  className="px-3 py-1.5 rounded-lg bg-white border border-slate-200 text-[#0A5C4C] font-bold hover:bg-emerald-50 shrink-0"
                >
                  Review
                </Link>
              </div>
            ))
          ) : (
            <p className="text-slate-400">No student submissions yet.</p>
          )}
        </div>
      </div>
    </div>
  );
}
