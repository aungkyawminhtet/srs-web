"use client";

import React, { useState } from "react";
import {
  useMyEnrollmentsQuery,
  useProgramsQuery,
  useProfileQuery,
} from "@/hooks/api";
import type { EnrollmentItem, ProgramItem } from "@/lib/api/types";
import { CertificateModal } from "@/components/shared/CertificateModal";
import { MyLearningHeader } from "./(components)/MyLearningHeader";
import { EnrolledCoursesTable } from "./(components)/EnrolledCoursesTable";
import { CourseDetailsModal } from "./(components)/CourseDetailsModal";

export default function MyLearningPage() {
  const { data: user } = useProfileQuery();
  const { data: enrollments, isLoading } = useMyEnrollmentsQuery();
  const { data: programs } = useProgramsQuery();

  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [selectedEnrollment, setSelectedEnrollment] =
    useState<EnrollmentItem | null>(null);
  const [certificateEnrollment, setCertificateEnrollment] =
    useState<EnrollmentItem | null>(null);

  const enrolledList = enrollments ?? [];
  const programList = programs ?? [];

  const getLinkedProgram = (enr: EnrollmentItem): ProgramItem | undefined => {
    const progId =
      typeof enr.programId === "object" ? enr.programId?._id : enr.programId;
    return programList.find(
      (p) => p._id === progId || p.title === enr.programTitle
    );
  };

  const filtered = enrolledList.filter((enr) => {
    if (statusFilter !== "all" && enr.status !== statusFilter) return false;
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (
      (enr.programTitle || "").toLowerCase().includes(q) ||
      (enr.advisorName || "").toLowerCase().includes(q)
    );
  });

  const activeProgram = selectedEnrollment
    ? getLinkedProgram(selectedEnrollment)
    : undefined;
  const certProg = certificateEnrollment
    ? getLinkedProgram(certificateEnrollment)
    : undefined;

  return (
    <div className="space-y-6 pb-12 font-sans">
      <MyLearningHeader />

      <EnrolledCoursesTable
        enrollments={filtered}
        isLoading={isLoading}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        statusFilter={statusFilter}
        onStatusFilterChange={setStatusFilter}
        getLinkedProgram={getLinkedProgram}
        onSelectEnrollment={setSelectedEnrollment}
        onOpenCertificate={setCertificateEnrollment}
      />

      {selectedEnrollment && (
        <CourseDetailsModal
          enrollment={selectedEnrollment}
          program={activeProgram}
          onClose={() => setSelectedEnrollment(null)}
          onViewCertificate={(target) => {
            setSelectedEnrollment(null);
            setCertificateEnrollment(target);
          }}
        />
      )}

      {certificateEnrollment && (
        <CertificateModal
          open={true}
          onClose={() => setCertificateEnrollment(null)}
          studentName={
            certificateEnrollment.studentName || user?.name || "Student"
          }
          programTitle={certificateEnrollment.programTitle}
          advisorName={
            certificateEnrollment.advisorName ||
            certProg?.tutorName ||
            "Academic Faculty"
          }
          subject={certProg?.subject || certProg?.category}
          modulesCount={
            certProg?.syllabus?.length || certificateEnrollment.totalLessons
          }
          certificateCode={certificateEnrollment.certificateCode}
          issuedAt={certificateEnrollment.certificateIssuedAt}
        />
      )}
    </div>
  );
}
