"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { AlertCircle, ArrowLeft } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import {
  useEnrollmentDetailQuery,
  useProgramQuery,
  useProgramsQuery,
  useMyAssignmentsQuery,
  useLibraryQuery,
  useProfileQuery,
} from "@/hooks/api";
import { CertificateModal } from "@/components/shared/CertificateModal";
import { COURSE_WORKSPACE_LABELS } from "@/constants/dashboard/my-learning";
import { computeEnrollmentProgress } from "../(components)/EnrolledCoursesTable";
import { CourseWorkspaceHeader } from "./(components)/CourseWorkspaceHeader";
import { CourseSyllabusProgress } from "./(components)/CourseSyllabusProgress";
import { CourseAssignmentsAndMaterials } from "./(components)/CourseAssignmentsAndMaterials";

export default function CourseWorkspaceDetailPage() {
  const params = useParams();
  const enrollmentId = (params?.id as string) || "";

  const { data: user } = useProfileQuery();
  const { data: enrollment, isLoading: enrollmentLoading } =
    useEnrollmentDetailQuery(enrollmentId);

  const rawProgramId =
    typeof enrollment?.programId === "object"
      ? enrollment.programId?._id
      : enrollment?.programId || "";

  const { data: directProgram } = useProgramQuery(rawProgramId);
  const { data: allPrograms } = useProgramsQuery();
  const { data: allAssignments } = useMyAssignmentsQuery();
  const { data: allMaterials } = useLibraryQuery();

  const [certificateOpen, setCertificateOpen] = useState(false);

  if (enrollmentLoading) {
    return (
      <div className="space-y-6 pb-12">
        <Skeleton className="h-36 w-full rounded-3xl" />
        <Skeleton className="h-64 w-full rounded-3xl" />
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Skeleton className="h-52 w-full rounded-3xl" />
          <Skeleton className="h-52 w-full rounded-3xl" />
        </div>
      </div>
    );
  }

  if (!enrollment) {
    return (
      <div className="bg-white rounded-3xl p-8 border border-slate-200 text-center max-w-md mx-auto my-12 space-y-4">
        <AlertCircle className="w-8 h-8 text-slate-400 mx-auto" />
        <h2 className="text-lg font-bold text-slate-800">
          {COURSE_WORKSPACE_LABELS.notFoundTitle}
        </h2>
        <p className="text-xs text-slate-500">
          {COURSE_WORKSPACE_LABELS.notFoundDescription}
        </p>
        <Link
          href={COURSE_WORKSPACE_LABELS.backHref}
          className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#0A5C4C] text-white text-xs font-bold rounded-xl"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>{COURSE_WORKSPACE_LABELS.backLabel}</span>
        </Link>
      </div>
    );
  }

  const program =
    directProgram ||
    (allPrograms ?? []).find(
      (p) => p._id === rawProgramId || p.title === enrollment.programTitle
    );

  const { pct, completed, total } = computeEnrollmentProgress(
    enrollment,
    program
  );

  const hasCertificate =
    pct === 100 &&
    (enrollment.status === "approved" ||
      enrollment.status === "completed" ||
      Boolean(enrollment.certificateCode));

  const courseTitleLower = (enrollment.programTitle || "").toLowerCase();
  const matchedProgramId = program?._id || rawProgramId;

  const courseAssignments = (allAssignments ?? []).filter((asg) => {
    if (
      matchedProgramId &&
      (asg.programId === matchedProgramId || asg.courseId === matchedProgramId)
    ) {
      return true;
    }
    const asgCourse = (asg.courseTitle || asg.course || "").toLowerCase();
    return Boolean(courseTitleLower && asgCourse === courseTitleLower);
  });

  const courseMaterials = (allMaterials ?? []).filter((item) => {
    const matCourse = (item.courseTitle || "").toLowerCase();
    return Boolean(courseTitleLower && matCourse === courseTitleLower);
  });

  return (
    <div className="space-y-6 pb-12 font-sans">
      <CourseWorkspaceHeader
        enrollment={enrollment}
        program={program}
        progressPercent={pct}
        hasCertificate={hasCertificate}
        onOpenCertificate={() => setCertificateOpen(true)}
      />

      <CourseSyllabusProgress
        program={program}
        progressPercent={pct}
        completedModules={completed}
        totalModules={total}
        hasCertificate={hasCertificate}
        onOpenCertificate={() => setCertificateOpen(true)}
      />

      <CourseAssignmentsAndMaterials
        assignments={courseAssignments}
        materials={courseMaterials}
      />

      {certificateOpen && (
        <CertificateModal
          open={true}
          onClose={() => setCertificateOpen(false)}
          studentName={enrollment.studentName || user?.name || "Student"}
          programTitle={enrollment.programTitle}
          advisorName={
            enrollment.advisorName || program?.tutorName || "Academic Faculty"
          }
          subject={program?.subject || program?.category}
          modulesCount={program?.syllabus?.length || enrollment.totalLessons}
          certificateCode={enrollment.certificateCode}
          issuedAt={enrollment.certificateIssuedAt}
        />
      )}
    </div>
  );
}
