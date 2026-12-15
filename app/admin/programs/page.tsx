"use client";

import React, { useState, useMemo } from "react";
import Link from "next/link";
import {
  Plus,
  ExternalLink,
  CheckCircle2,
  X,
  Edit2,
  Trash2,
  Eye,
  AlertTriangle,
  Loader2,
  BookOpen,
  Layers,
  Users,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableHeader,
  TableBody,
  TableHead,
  TableRow,
  TableCell,
} from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";
import { ImageUploadField } from "@/components/shared/ImageUploadField";
import { usePagination } from "@/hooks/usePagination";
import { TablePagination } from "@/components/shared/TablePagination";
import {
  TableToolbar,
  SearchInput,
  FilterSelect,
} from "@/components/shared/TableToolbar";
import { FormSelect, MultiFormSelect } from "@/components/shared/CustomSelect";
import {
  useProgramsQuery,
  useCreateProgramMutation,
  useUpdateProgramMutation,
  useDeleteProgramMutation,
  useSubjectsQuery,
  useCreateSubjectMutation,
  useTutorsQuery,
  useAllEnrollmentsQuery,
} from "@/hooks/api";

export interface SyllabusModuleFormItem {
  title: string;
  description: string;
  hours?: number;
  topicsText: string;
  status?: "pending" | "in_progress" | "completed";
}

export interface AdminProgramFormState {
  id?: string;
  slug?: string;
  name: string;
  headline: string;
  subject: string;
  subjectId: string;
  grades: string;
  format: string;
  price: string;
  duration: string;
  lessonsCount: number | "";
  scheduleOptions: string;
  iconName: string;
  promise: string;
  overview: string;
  features: string[];
  syllabus: SyllabusModuleFormItem[];
  instructorIds: string[];
  state: "Published" | "Draft" | "Archived";
  thumbnail: string;
}

export interface AdminProgramRow extends AdminProgramFormState {
  id: string;
  delivery: string;
  mentorsCount: number;
  studentsCount: number;
  progress: number;
  completedModules: number;
  totalModules: number;
}

const BASE_SUBJECT_OPTIONS = [
  "Basic Coding",
  "Scratch Coding",
  "3D Modeling",
  "ICT & Digital Literacy",
  "Mobile App Development",
  "Python",
  "Web Design & Development",
  "AI Exploration",
  "Arduino",
  "IoT & Robotics",
];

const GRADE_OPTIONS = [
  "Age 5-7",
  "Age 7-9",
  "Age 8-10",
  "Age 8+",
  "Age 10-16",
  "Age 10-17",
  "Age 11-17",
  "Age 11-18",
  "Age 12-18",
  "Level 1",
  "Level 2",
  "Level 3",
  "Level 1+2",
  "All Levels",
];

const FORMAT_OPTIONS = ["Section 1", "Section 2", "Section 3", "One-on-One"];

const ICON_OPTIONS = [
  { value: "BookOpen", label: "Book (General / Reading)" },
  { value: "Code2", label: "Code (CS / Database / Tech)" },
  { value: "Calculator", label: "Calculator (Mathematics)" },
  { value: "FlaskConical", label: "Lab Flask (Sciences)" },
  { value: "TrendingUp", label: "Trending Up (Economics / Data)" },
  { value: "PenTool", label: "Pen (Writing / Design)" },
  { value: "Shapes", label: "Shapes (Foundations)" },
  { value: "Target", label: "Target (Exam Prep)" },
  { value: "GraduationCap", label: "Graduation Cap (College)" },
];

const parsePriceNumber = (priceText: string): number => {
  const num = parseFloat(priceText.replace(/[^0-9.]/g, ""));
  return Number.isNaN(num) ? 240 : num;
};

const extractId = (val: any): string => {
  if (!val) return "";
  if (typeof val === "string") return val;
  if (typeof val === "object" && val._id) return String(val._id);
  return "";
};

const buildDefaultOutcomes = (subjectLabel: string): string[] => [
  `Build strong conceptual mastery in ${subjectLabel}`,
  "Personalized pacing aligned to current schoolwork",
  "Interactive problem-solving with live mentor feedback",
  "Regular progress checkpoints shared with families",
];

const buildDefaultSyllabus = (
  subjectLabel: string,
): SyllabusModuleFormItem[] => [
  {
    title: "Diagnostic & Core Foundations",
    description: `Assess current strengths in ${subjectLabel} and establish clear learning milestones.`,
    hours: 4,
    topicsText:
      "Baseline skill check & goal setting\nCore concept review & confidence building",
  },
  {
    title: "Guided Practice & Application",
    description:
      "Work through progressively challenging problems with real-time mentor feedback.",
    hours: 6,
    topicsText:
      "Step-by-step problem solving strategies\nSchool coursework & assignment alignment",
  },
  {
    title: "Mastery & Independent Fluency",
    description:
      "Synthesize concepts and prepare confidently for quizzes, projects, and exams.",
    hours: 6,
    topicsText:
      "Independent application & review\nMilestone assessment & next-step roadmap",
  },
];

export default function AdminProgramsPage() {
  const [selectedTab, setSelectedTab] = useState("all");
  const [subjectFilter, setSubjectFilter] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [notice, setNotice] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  // Live database queries & mutations
  const { data: dbPrograms, isLoading: isProgramsLoading } = useProgramsQuery({
    all: "true",
  });
  const { data: dbSubjects } = useSubjectsQuery();
  const createSubjectMutation = useCreateSubjectMutation();
  const { data: dbTutors } = useTutorsQuery({ all: "true" });
  const { data: dbEnrollments } = useAllEnrollmentsQuery({ summary: "true" });
  const [isAddingSubject, setIsAddingSubject] = useState(false);
  const [newSubjectName, setNewSubjectName] = useState("");
  const createMutation = useCreateProgramMutation();
  const updateMutation = useUpdateProgramMutation();
  const deleteMutation = useDeleteProgramMutation();

  const subjectOptions = useMemo(() => {
    const dynamicNames = (dbSubjects || [])
      .map((s) => s.name || s.title)
      .filter((n): n is string => Boolean(n));
    return Array.from(new Set([...dynamicNames, ...BASE_SUBJECT_OPTIONS]));
  }, [dbSubjects]);

  const makeBlankForm = (): AdminProgramFormState => ({
    name: "",
    headline: "",
    subject: "General",
    subjectId: "",
    grades: "",
    format: "",
    price: "",
    duration: "",
    lessonsCount: "",
    scheduleOptions: "",
    iconName: "BookOpen",
    promise: "",
    overview: "",
    features: [],
    syllabus: [],
    instructorIds: [],
    state: "Published",
    thumbnail: "",
  });

  const programs: AdminProgramRow[] = useMemo(() => {
    if (!dbPrograms) return [];
    return dbPrograms.map((p) => {
      const formatVal = p.format || "One-to-one";
      const durationVal = p.duration || "60 min";
      const lessonsVal = p.lessonsCount || 8;
      const statusVal: "Published" | "Draft" | "Archived" =
        p.status === "draft"
          ? "Draft"
          : p.status === "archived" || p.isActive === false
            ? "Archived"
            : "Published";
      const priceVal =
        p.priceText ||
        (p.tuitionFee
          ? `$${p.tuitionFee}/month`
          : p.price
            ? `$${p.price}/month`
            : "$240/month");

      const subjName = p.subject || p.curriculum || "General";
      const directSubjId = extractId(p.subjectId);
      const matchedSubjDoc =
        (dbSubjects || []).find((s) => s._id === directSubjId) ||
        (dbSubjects || []).find(
          (s) =>
            (s.name || s.title || "").toLowerCase() === subjName.toLowerCase(),
        );

      // Collect connected instructors from both Program.instructorIds and Tutor.programIds
      const fromProgIds = (p.instructorIds || [])
        .map(extractId)
        .filter(Boolean);
      const leadId = extractId(p.tutorId);
      const fromTutors = (dbTutors || [])
        .filter((t) =>
          (t.programIds || []).some((pid) => extractId(pid) === p._id),
        )
        .map((t) => t._id);
      const mergedInstructorIds = Array.from(
        new Set([...fromProgIds, ...(leadId ? [leadId] : []), ...fromTutors]),
      );

      const savedFeatures =
        p.features && p.features.length > 0
          ? p.features
          : buildDefaultOutcomes(subjName);

      const savedSyllabus: SyllabusModuleFormItem[] =
        p.syllabus && p.syllabus.length > 0
          ? p.syllabus.map((m, idx) => {
              const desc = m.description || m.desc || "";
              const topicsArr =
                m.topics && m.topics.length > 0
                  ? m.topics
                  : [
                      desc || "Guided concept walkthrough",
                      "Interactive practice & feedback",
                    ];
              return {
                title: m.title || `Module ${idx + 1}`,
                description: desc,
                hours: m.hours,
                topicsText: topicsArr.join("\n"),
                status: m.status || "pending",
              };
            })
          : buildDefaultSyllabus(subjName);

      const rawSyllabus = p.syllabus || [];
      const totalModules = rawSyllabus.length;
      const completedModules = rawSyllabus.filter(
        (m) => m.status === "completed",
      ).length;
      const computedProgress =
        totalModules > 0
          ? Math.round((completedModules / totalModules) * 100)
          : p.progress ?? 0;

      const enrolledStudentKeys = new Set(
        (dbEnrollments || [])
          .filter(
            (enr) =>
              enr.status !== "rejected" &&
              (extractId(enr.programId) === p._id ||
                (enr.programTitle || "").toLowerCase() ===
                  p.title.toLowerCase()),
          )
          .map(
            (enr) =>
              extractId(enr.studentId) ||
              (enr.studentEmail || "").toLowerCase().trim() ||
              enr._id,
          ),
      );

      return {
        id: p._id,
        slug: p.slug,
        name: p.title,
        headline: p.headline && p.headline !== p.description ? p.headline : "",
        subject: matchedSubjDoc?.name || matchedSubjDoc?.title || subjName,
        subjectId: matchedSubjDoc?._id || directSubjId || "",
        grades: p.gradeLevel || p.level || "All Levels",
        format: formatVal,
        price: priceVal,
        duration: durationVal,
        lessonsCount: lessonsVal,
        scheduleOptions:
          p.scheduleOptions || "Flexible weekday & weekend slots",
        iconName: p.iconName || "BookOpen",
        promise: p.description || "",
        overview: p.overview || p.description || "",
        features: savedFeatures,
        syllabus: savedSyllabus,
        instructorIds: mergedInstructorIds,
        mentorsCount: mergedInstructorIds.length,
        studentsCount: enrolledStudentKeys.size,
        progress: computedProgress,
        completedModules,
        totalModules,
        state: statusVal,
        delivery: `${formatVal} · ${durationVal} · ${lessonsVal} lessons`,
        thumbnail: p.thumbnail || "",
      };
    });
  }, [dbPrograms, dbSubjects, dbTutors, dbEnrollments]);

  // Modal states
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [formMode, setFormMode] = useState<"create" | "edit">("create");
  const [formState, setFormState] = useState<AdminProgramFormState>(() =>
    makeBlankForm(),
  );

  const [deletingProgram, setDeletingProgram] =
    useState<AdminProgramRow | null>(null);

  const showNotice = (msg: string) => {
    setNotice(msg);
    setTimeout(() => setNotice(null), 3500);
  };

  const openCreateModal = () => {
    setFormError(null);
    setFormMode("create");
    setFormState(makeBlankForm());
    setIsFormOpen(true);
  };

  const openEditModal = (program: AdminProgramRow) => {
    setFormError(null);
    setFormMode("edit");
    setFormState({
      ...program,
      features: [...program.features],
      syllabus: program.syllabus.map((m) => ({ ...m })),
      instructorIds: [...program.instructorIds],
    });
    setIsFormOpen(true);
  };

  const handleQuickAddSubject = async () => {
    const cleanName = newSubjectName.trim();
    if (!cleanName) return;
    try {
      const code =
        cleanName
          .replace(/[^a-zA-Z0-9]+/g, "")
          .slice(0, 6)
          .toUpperCase() || `SUB${Date.now().toString().slice(-3)}`;
      const created = await createSubjectMutation.mutateAsync({
        name: cleanName,
        title: cleanName,
        code,
        description: `${cleanName} curriculum`,
        status: "active",
      });
      setFormState((prev) => ({
        ...prev,
        subjectId: created._id,
        subject: created.name || created.title || cleanName,
      }));
      setNewSubjectName("");
      setIsAddingSubject(false);
      showNotice(`Subject "${cleanName}" added and selected.`);
    } catch (err: any) {
      setFormError(err?.message || "Failed to create subject.");
    }
  };

  const handleSubjectSelect = (val: string) => {
    if (!val || val === "none") {
      setFormState((prev) => ({
        ...prev,
        subjectId: "",
        subject: "General",
      }));
      return;
    }
    const byId = (dbSubjects || []).find((s) => s._id === val);
    if (byId) {
      const sName = byId.name || byId.title || "General";
      setFormState((prev) => ({
        ...prev,
        subjectId: byId._id,
        subject: sName,
      }));
    } else {
      const byName = (dbSubjects || []).find(
        (s) => (s.name || s.title || "").toLowerCase() === val.toLowerCase(),
      );
      setFormState((prev) => ({
        ...prev,
        subjectId: byName?._id || "",
        subject: val,
      }));
    }
  };

  const toggleInstructor = (tutorId: string) => {
    setFormState((prev) => {
      const exists = prev.instructorIds.includes(tutorId);
      return {
        ...prev,
        instructorIds: exists
          ? prev.instructorIds.filter((id) => id !== tutorId)
          : [...prev.instructorIds, tutorId],
      };
    });
  };

  const handleSaveSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formState.name.trim()) {
      setFormError("Program title is required.");
      return;
    }

    setFormError(null);
    const numericFee = parsePriceNumber(formState.price);
    const cleanedFeatures = formState.features
      .map((f) => f.trim())
      .filter(Boolean);
    const cleanedSyllabus = formState.syllabus
      .filter((m) => m.title.trim() || m.description.trim())
      .map((m, idx) => ({
        moduleNumber: idx + 1,
        title: m.title.trim() || `Module ${idx + 1}`,
        desc: m.description.trim(),
        description: m.description.trim(),
        hours: m.hours ? Number(m.hours) : undefined,
        topics: m.topicsText
          .split("\n")
          .map((t) => t.trim())
          .filter(Boolean),
        status: m.status || "pending",
      }));

    const overviewText =
      formState.overview.trim() ||
      formState.promise.trim() ||
      `Personalized ${formState.subject} pathway tailored to student pace and curriculum.`;

    const payload = {
      title: formState.name.trim(),
      headline: formState.headline.trim(),
      subject: formState.subjectId
        ? formState.subject
        : formState.subject || "General",
      subjectId: formState.subjectId || undefined,
      subjectIds: formState.subjectId ? [formState.subjectId] : [],
      curriculum: formState.subject,
      category: formState.subject,
      gradeLevel: formState.grades,
      level: formState.grades,
      format: formState.format,
      duration: formState.duration.trim() || "60 min",
      lessonsCount: Number(formState.lessonsCount) || 8,
      scheduleOptions:
        formState.scheduleOptions.trim() || "Flexible weekday & weekend slots",
      iconName: formState.iconName || "BookOpen",
      description: formState.promise.trim() || overviewText,
      overview: overviewText,
      features: cleanedFeatures,
      syllabus: cleanedSyllabus,
      instructorIds: formState.instructorIds,
      tuitionFee: numericFee,
      price: numericFee,
      priceText: formState.price.trim() || `$${numericFee}/month`,
      thumbnail: formState.thumbnail,
      status:
        formState.state === "Published"
          ? ("active" as const)
          : formState.state === "Draft"
            ? ("draft" as const)
            : ("archived" as const),
      isActive: formState.state === "Published",
    };

    try {
      if (formMode === "edit" && formState.id) {
        await updateMutation.mutateAsync({
          id: formState.id,
          payload,
        });
        showNotice(`Program "${formState.name}" updated!`);
      } else {
        await createMutation.mutateAsync(payload);
        showNotice(`Program "${formState.name}" created!`);
      }
      setIsFormOpen(false);
    } catch (err: any) {
      setFormError(err.message || "Failed to save program.");
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deletingProgram) return;
    try {
      await deleteMutation.mutateAsync(deletingProgram.id);
      showNotice(`Program "${deletingProgram.name}" deleted.`);
      setDeletingProgram(null);
    } catch (err: any) {
      alert("Failed to delete program: " + (err.message || "Unknown error"));
    }
  };

  const filteredPrograms = programs.filter((p) => {
    if (selectedTab === "published" && p.state !== "Published") return false;
    if (selectedTab === "drafts" && p.state !== "Draft") return false;
    if (
      subjectFilter !== "all" &&
      p.subject.toLowerCase() !== subjectFilter.toLowerCase()
    ) {
      return false;
    }
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      return (
        p.name.toLowerCase().includes(q) ||
        p.subject.toLowerCase().includes(q) ||
        p.grades.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const pagination = usePagination(filteredPrograms, 50);
  const hasActiveFilters =
    Boolean(searchQuery.trim()) ||
    selectedTab !== "all" ||
    subjectFilter !== "all";
  const isSaving = createMutation.isPending || updateMutation.isPending;

  const subjectSelectOptions = useMemo(() => {
    const dbOpts = (dbSubjects || []).map((s) => ({
      value: s._id,
      label: s.code ? `${s.name || s.title} (${s.code})` : `${s.name || s.title}`,
    }));
    return [{ value: "none", label: "None" }, ...dbOpts];
  }, [dbSubjects]);

  const dynamicLevelOptions = useMemo(() => {
    const fromDb = programs
      .map((p) => p.grades)
      .filter((v): v is string => Boolean(v && v.trim()));
    return Array.from(new Set([...fromDb, ...GRADE_OPTIONS]));
  }, [programs]);

  const dynamicFormatOptions = useMemo(() => {
    const fromDb = programs
      .map((p) => p.format)
      .filter((v): v is string => Boolean(v && v.trim()));
    return Array.from(new Set([...fromDb, ...FORMAT_OPTIONS]));
  }, [programs]);

  return (
    <div className="space-y-6 sm:space-y-8 pb-12 font-sans">
      {/* Toast Notice */}
      {notice && (
        <div className="fixed bottom-6 right-6 z-50 bg-[#0B1E2B] text-emerald-300 border border-emerald-500/40 px-4 py-3 rounded-2xl shadow-xl flex items-center gap-2.5 text-xs font-semibold animate-in slide-in-from-bottom-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{notice}</span>
        </div>
      )}

      {/* Header */}
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-[#0B1E2B] tracking-tight font-display">
            Programs
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Manage full program detail pages, curriculum modules, connected
            subjects, and course mentors.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex items-center gap-2 bg-[#0A5C4C] hover:bg-[#08483B] text-white text-xs sm:text-sm font-bold px-4 py-2.5 rounded-xl shadow-xs transition-all cursor-pointer shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>Add Program</span>
        </button>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-2xs">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
            Total Programs
          </span>
          <div className="text-2xl font-black text-[#0B1E2B] font-display">
            {programs.length}
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-2xs">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
            Published
          </span>
          <div className="text-2xl font-black text-[#0A5C4C] font-display">
            {programs.filter((p) => p.state === "Published").length}
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-2xs">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
            Connected Subjects
          </span>
          <div className="text-2xl font-black text-[#0B1E2B] font-display">
            {new Set(programs.map((p) => p.subject)).size}
          </div>
        </div>
      </div>

      {/* Programs Table */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs overflow-hidden">
        <TableToolbar
          search={
            <SearchInput
              value={searchQuery}
              onChange={setSearchQuery}
              placeholder="Search title, subject, grades..."
            />
          }
          showReset={hasActiveFilters}
          onReset={() => {
            setSearchQuery("");
            setSelectedTab("all");
            setSubjectFilter("all");
          }}
        >
          <FilterSelect
            label="Subject"
            value={subjectFilter}
            onChange={setSubjectFilter}
            options={[
              { value: "all", label: "All Subjects" },
              ...subjectOptions.map((s) => ({ value: s, label: s })),
            ]}
          />
          <FilterSelect
            label="Status"
            value={selectedTab}
            onChange={setSelectedTab}
            options={[
              { value: "all", label: "All" },
              { value: "published", label: "Published" },
              { value: "drafts", label: "Draft" },
            ]}
          />
        </TableToolbar>

        <div className="overflow-x-auto">
          <Table className="w-full text-left">
            <TableHeader>
              <TableRow className="border-b border-slate-200/80 bg-slate-50/75 text-[11px] font-bold text-slate-500 uppercase tracking-wider font-mono">
                <TableHead className="py-3.5 px-4 font-bold text-slate-500">
                  Program &amp; Outline
                </TableHead>
                <TableHead className="py-3.5 px-4 font-bold text-slate-500">
                  Connected Subject
                </TableHead>
                <TableHead className="py-3.5 px-4 font-bold text-slate-500">
                  Mentors
                </TableHead>
                <TableHead className="py-3.5 px-4 font-bold text-slate-500">
                  Students
                </TableHead>
                <TableHead className="py-3.5 px-4 font-bold text-slate-500">
                  Grades
                </TableHead>
                <TableHead className="py-3.5 px-4 font-bold text-slate-500">
                  Pricing
                </TableHead>
                <TableHead className="py-3.5 px-4 font-bold text-slate-500">
                  Progress
                </TableHead>
                <TableHead className="py-3.5 px-4 font-bold text-slate-500">
                  Status
                </TableHead>
                <TableHead className="py-3.5 px-4 text-right font-bold text-slate-500">
                  Actions
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody className="divide-y divide-slate-100 text-xs">
              {isProgramsLoading ? (
                Array.from({ length: 3 }).map((_, idx) => (
                  <TableRow key={`prog-skeleton-${idx}`}>
                    <TableCell className="py-3.5 px-4">
                      <div className="flex items-center gap-3">
                        <Skeleton className="w-14 h-10 rounded-xl shrink-0" />
                        <div className="space-y-1.5">
                          <Skeleton className="h-4 w-44" />
                          <Skeleton className="h-3 w-32" />
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="py-3.5 px-4">
                      <Skeleton className="h-6 w-24 rounded-md" />
                    </TableCell>
                    <TableCell className="py-3.5 px-4">
                      <Skeleton className="h-4 w-16" />
                    </TableCell>
                    <TableCell className="py-3.5 px-4">
                      <Skeleton className="h-4 w-16" />
                    </TableCell>
                    <TableCell className="py-3.5 px-4">
                      <Skeleton className="h-4 w-16" />
                    </TableCell>
                    <TableCell className="py-3.5 px-4">
                      <Skeleton className="h-4 w-16" />
                    </TableCell>
                    <TableCell className="py-3.5 px-4">
                      <Skeleton className="h-4 w-24" />
                    </TableCell>
                    <TableCell className="py-3.5 px-4">
                      <Skeleton className="h-5 w-20 rounded-full" />
                    </TableCell>
                    <TableCell className="py-3.5 px-4 text-right">
                      <Skeleton className="h-7 w-20 ml-auto rounded-lg" />
                    </TableCell>
                  </TableRow>
                ))
              ) : filteredPrograms.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={9} className="py-12 text-center">
                    <div className="flex flex-col items-center justify-center gap-2 text-slate-500">
                      <BookOpen className="w-8 h-8 text-slate-300" />
                      <p className="text-sm font-bold text-slate-700">
                        No programs found
                      </p>
                      <p className="text-xs text-slate-400">
                        Click &quot;Add Program&quot; above to create your first
                        program pathway.
                      </p>
                    </div>
                  </TableCell>
                </TableRow>
              ) : (
                pagination.pageItems.map((program) => (
                  <TableRow
                    key={program.id}
                    className="hover:bg-slate-50/60 transition-colors"
                  >
                    <TableCell className="py-3.5 px-4">
                      <div className="flex items-center gap-3">
                        <div className="w-14 h-10 rounded-xl overflow-hidden bg-slate-100 border border-slate-200 shrink-0 relative">
                          {program.thumbnail ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              src={program.thumbnail}
                              alt={program.name}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-[#0A5C4C] bg-emerald-50 text-[10px] font-bold">
                              SRS
                            </div>
                          )}
                        </div>
                        <div className="min-w-0 max-w-xs">
                          <Link
                            href={`/programs/${program.id}`}
                            target="_blank"
                            className="font-bold text-slate-900 hover:text-[#0A5C4C] text-sm truncate block"
                          >
                            {program.name}
                          </Link>
                          {(() => {
                            const fullOutline = `${program.delivery} · ${program.syllabus.length} modules`;
                            const shortOutline =
                              fullOutline.length > 25
                                ? `${fullOutline.slice(0, 25).trimEnd()}...`
                                : fullOutline;
                            return (
                              <div
                                title={fullOutline}
                                className="text-[11px] text-slate-500 truncate mt-0.5"
                              >
                                {shortOutline}
                              </div>
                            );
                          })()}
                        </div>
                      </div>
                    </TableCell>

                    <TableCell className="py-3.5 px-4">
                      <Badge
                        variant="outline"
                        className="font-semibold text-emerald-800 bg-emerald-50 px-2.5 py-1 rounded-md border border-emerald-200/60 text-[11px]"
                      >
                        {program.subject}
                      </Badge>
                    </TableCell>

                    <TableCell className="py-3.5 px-4">
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-slate-700">
                        <Users className="w-3.5 h-3.5 text-slate-400" />
                        <span>{program.mentorsCount}</span>
                      </span>
                    </TableCell>

                    <TableCell className="py-3.5 px-4">
                      <Link
                        href={`/admin/students?tab=students&program=${encodeURIComponent(program.name)}`}
                        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-sky-50 hover:bg-sky-100 border border-sky-200/80 text-sky-700 text-xs font-bold transition-colors"
                        title={`View ${program.studentsCount} enrolled student(s) in ${program.name}`}
                      >
                        <Users className="w-3.5 h-3.5" />
                        <span>{program.studentsCount}</span>
                      </Link>
                    </TableCell>

                    <TableCell className="py-3.5 px-4 font-semibold text-slate-700">
                      {program.grades}
                    </TableCell>

                    <TableCell className="py-3.5 px-4 font-bold text-slate-900">
                      {program.price}
                    </TableCell>

                    <TableCell className="py-3.5 px-4">
                      <div className="w-28 space-y-1">
                        <div className="flex items-center justify-between text-[11px] font-semibold">
                          <span className="text-slate-600">
                            {program.completedModules}/{program.totalModules}
                          </span>
                          <span className="font-mono font-bold text-sky-700">
                            {program.progress}%
                          </span>
                        </div>
                        <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                          <div
                            className={`h-full rounded-full ${
                              program.progress === 100
                                ? "bg-emerald-500"
                                : "bg-sky-500"
                            }`}
                            style={{ width: `${program.progress}%` }}
                          />
                        </div>
                      </div>
                    </TableCell>

                    <TableCell className="py-3.5 px-4">
                      <Badge
                        variant="outline"
                        className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${
                          program.state === "Published"
                            ? "bg-emerald-100 text-emerald-800 border-emerald-200"
                            : "bg-amber-100 text-amber-800 border-amber-200"
                        }`}
                      >
                        <span
                          className={`w-1.5 h-1.5 rounded-full ${
                            program.state === "Published"
                              ? "bg-emerald-600"
                              : "bg-amber-600"
                          }`}
                        />
                        {program.state}
                      </Badge>
                    </TableCell>

                    <TableCell className="py-3.5 px-4 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <Link
                          href={`/admin/programs/${program.id}`}
                          className="p-1.5 hover:bg-sky-50 rounded-lg text-slate-600 hover:text-sky-700 transition-colors"
                          title="View Program Details"
                        >
                          <Eye className="w-4 h-4" />
                        </Link>
                        <button
                          type="button"
                          onClick={() => openEditModal(program)}
                          className="p-1.5 hover:bg-emerald-50 rounded-lg text-emerald-700 transition-colors cursor-pointer"
                          title="Edit Full Program Details"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeletingProgram(program)}
                          className="p-1.5 hover:bg-rose-50 rounded-lg text-rose-600 transition-colors cursor-pointer"
                          title="Delete Program"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>

        <TablePagination
          page={pagination.page}
          pageSize={pagination.pageSize}
          total={pagination.total}
          totalPages={pagination.totalPages}
          onPageChange={pagination.setPage}
          onPageSizeChange={pagination.setPageSize}
        />
      </div>

      {/* --- CREATE / EDIT FULL PROGRAM DETAIL MODAL --- */}
      {isFormOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-3xl w-full p-6 sm:p-8 border border-slate-200 shadow-2xl relative animate-in fade-in zoom-in-95 my-8 max-h-[92vh] overflow-y-auto">
            <button
              type="button"
              onClick={() => setIsFormOpen(false)}
              className="absolute top-5 right-5 text-slate-400 hover:text-slate-600 p-1.5 rounded-full cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="mb-5 pr-8">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#0A5C4C] font-mono">
                {formMode === "edit"
                  ? "Manage Program Detail Page"
                  : "Curriculum Builder"}
              </span>
              <h2 className="text-xl sm:text-2xl font-black text-[#0B1E2B] font-display mt-0.5">
                {formMode === "edit"
                  ? `Edit ${formState.name}`
                  : "Create New Program"}
              </h2>
              <p className="text-xs text-slate-500 mt-1">
                Every field below controls what learners see on the public
                program detail page (overview, summary sidebar, outcomes,
                curriculum breakdown, and mentors).
              </p>
            </div>

            {formError && (
              <div className="mb-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs font-semibold text-rose-700">
                {formError}
              </div>
            )}

            <form onSubmit={handleSaveSubmit} className="space-y-6 text-xs">
              {/* 1. Visual & Core Identity */}
              <div className="space-y-4 p-4 sm:p-5 rounded-2xl bg-slate-50/70 border border-slate-200/80">
                <div className="font-extrabold text-slate-800 uppercase tracking-wider text-[11px] font-mono">
                  1. Program Identity &amp; Connected Subject
                </div>

                <ImageUploadField
                  label="Course Cover Banner / Thumbnail"
                  value={formState.thumbnail}
                  onChange={(url) =>
                    setFormState({ ...formState, thumbnail: url })
                  }
                  folder="programs"
                  aspectRatio="banner"
                  helperText="16:9 banner displayed at top of program detail page."
                />

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div className="sm:col-span-2">
                    <label className="font-bold text-slate-700 block mb-1">
                      Program Title <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={formState.name}
                      onChange={(e) =>
                        setFormState({ ...formState, name: e.target.value })
                      }
                      placeholder="Enter program title"
                      className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:border-[#0A5C4C]"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="font-bold text-slate-700 block mb-1">
                      Subtitle / Headline (optional)
                    </label>
                    <input
                      type="text"
                      value={formState.headline}
                      onChange={(e) =>
                        setFormState({ ...formState, headline: e.target.value })
                      }
                      placeholder="Enter subtitle"
                      className="w-full px-3.5 py-2 bg-white border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:border-[#0A5C4C]"
                    />
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="font-bold text-slate-700">
                        Connected Subject
                      </label>
                      <button
                        type="button"
                        onClick={() => setIsAddingSubject((prev) => !prev)}
                        className="text-[11px] font-bold text-sky-600 hover:text-sky-700 cursor-pointer"
                      >
                        {isAddingSubject ? "Cancel" : "+ New Subject"}
                      </button>
                    </div>
                    <FormSelect
                      value={
                        formState.subjectId
                          ? formState.subjectId
                          : formState.subject && formState.subject !== "General"
                            ? formState.subject
                            : "none"
                      }
                      onChange={handleSubjectSelect}
                      options={
                        subjectSelectOptions.some(
                          (o) =>
                            o.value ===
                            (formState.subjectId ||
                              (formState.subject !== "General"
                                ? formState.subject
                                : "none")),
                        )
                          ? subjectSelectOptions
                          : [
                              subjectSelectOptions[0],
                              {
                                value: formState.subjectId || formState.subject,
                                label: formState.subject,
                              },
                              ...subjectSelectOptions.slice(1),
                            ]
                      }
                      className="bg-white"
                    />
                    {isAddingSubject && (
                      <div className="mt-2 flex items-center gap-1.5">
                        <input
                          type="text"
                          value={newSubjectName}
                          onChange={(e) => setNewSubjectName(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === "Enter") {
                              e.preventDefault();
                              handleQuickAddSubject();
                            }
                          }}
                          placeholder="Enter new subject name"
                          className="flex-1 px-3 py-1.5 bg-white border border-sky-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:border-sky-500"
                        />
                        <button
                          type="button"
                          onClick={handleQuickAddSubject}
                          disabled={
                            createSubjectMutation.isPending ||
                            !newSubjectName.trim()
                          }
                          className="px-3 py-1.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold cursor-pointer disabled:opacity-50"
                        >
                          {createSubjectMutation.isPending ? "..." : "Add"}
                        </button>
                      </div>
                    )}
                  </div>

                  <div>
                    <label className="font-bold text-slate-700 block mb-1">
                      Grade / Learner Level
                    </label>
                    <input
                      type="text"
                      list="program-level-suggestions"
                      value={formState.grades}
                      onChange={(e) =>
                        setFormState({ ...formState, grades: e.target.value })
                      }
                      placeholder="Enter level or age"
                      className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:border-sky-500"
                    />
                    <datalist id="program-level-suggestions">
                      {dynamicLevelOptions.map((g) => (
                        <option key={g} value={g} />
                      ))}
                    </datalist>
                  </div>

                  <div>
                    <label className="font-bold text-slate-700 block mb-1">
                      Badge Icon
                    </label>
                    <FormSelect
                      value={formState.iconName}
                      onChange={(val) =>
                        setFormState({ ...formState, iconName: val })
                      }
                      options={ICON_OPTIONS}
                    />
                  </div>

                  <div>
                    <label className="font-bold text-slate-700 block mb-1">
                      Publication Status
                    </label>
                    <FormSelect
                      value={formState.state}
                      onChange={(val) =>
                        setFormState({
                          ...formState,
                          state: val as "Published" | "Draft" | "Archived",
                        })
                      }
                      options={[
                        {
                          value: "Published",
                          label: "Published (Live on Website)",
                        },
                        { value: "Draft", label: "Draft (Hidden)" },
                        { value: "Archived", label: "Archived" },
                      ]}
                    />
                  </div>
                </div>
              </div>

              {/* 2. Course Summary Sidebar Details */}
              <div className="space-y-4 p-4 sm:p-5 rounded-2xl bg-slate-50/70 border border-slate-200/80">
                <div className="font-extrabold text-slate-800 uppercase tracking-wider text-[11px] font-mono">
                  2. Course Tuition &amp; Summary Sidebar
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                  <div>
                    <label className="font-bold text-slate-700 block mb-1">
                      Course Price
                    </label>
                    <input
                      type="text"
                      value={formState.price}
                      onChange={(e) =>
                        setFormState({ ...formState, price: e.target.value })
                      }
                      placeholder="Enter course price"
                      className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:border-[#0A5C4C]"
                    />
                  </div>

                  <div>
                    <label className="font-bold text-slate-700 block mb-1">
                      Session Duration
                    </label>
                    <input
                      type="text"
                      value={formState.duration}
                      onChange={(e) =>
                        setFormState({ ...formState, duration: e.target.value })
                      }
                      placeholder="Enter session duration"
                      className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:border-[#0A5C4C]"
                    />
                  </div>

                  <div>
                    <label className="font-bold text-slate-700 block mb-1">
                      Lessons / Package
                    </label>
                    <input
                      type="number"
                      min={1}
                      max={100}
                      value={formState.lessonsCount}
                      onChange={(e) =>
                        setFormState({
                          ...formState,
                          lessonsCount: e.target.value
                            ? Number(e.target.value)
                            : "",
                        })
                      }
                      placeholder="Enter lessons count"
                      className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:border-[#0A5C4C]"
                    />
                  </div>

                  <div>
                    <label className="font-bold text-slate-700 block mb-1">
                      Delivery Format
                    </label>
                    <input
                      type="text"
                      list="program-format-suggestions"
                      value={formState.format}
                      onChange={(e) =>
                        setFormState({ ...formState, format: e.target.value })
                      }
                      placeholder="Enter section or format"
                      className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:border-sky-500"
                    />
                    <datalist id="program-format-suggestions">
                      {dynamicFormatOptions.map((f) => (
                        <option key={f} value={f} />
                      ))}
                    </datalist>
                  </div>

                  <div className="sm:col-span-2 lg:col-span-4">
                    <label className="font-bold text-slate-700 block mb-1">
                      Time &amp; Schedule Options
                    </label>
                    <input
                      type="text"
                      value={formState.scheduleOptions}
                      onChange={(e) =>
                        setFormState({
                          ...formState,
                          scheduleOptions: e.target.value,
                        })
                      }
                      placeholder="Enter schedule options"
                      className="w-full px-3.5 py-2 bg-white border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:border-[#0A5C4C]"
                    />
                  </div>
                </div>
              </div>

              {/* 3. Overview & What Students Will Master */}
              <div className="space-y-4 p-4 sm:p-5 rounded-2xl bg-slate-50/70 border border-slate-200/80">
                <div className="font-extrabold text-slate-800 uppercase tracking-wider text-[11px] font-mono">
                  3. Overview &amp; Learning Outcomes (&quot;What students will
                  master&quot;)
                </div>

                <div>
                  <label className="font-bold text-slate-700 block mb-1">
                    Short Card Summary (Catalog Card)
                  </label>
                  <textarea
                    rows={2}
                    value={formState.promise}
                    onChange={(e) =>
                      setFormState({ ...formState, promise: e.target.value })
                    }
                    placeholder="Enter short summary"
                    className="w-full px-3.5 py-2 bg-white border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:border-[#0A5C4C]"
                  />
                </div>

                <div>
                  <label className="font-bold text-slate-700 block mb-1">
                    Full Detail Page Overview
                  </label>
                  <textarea
                    rows={3}
                    value={formState.overview}
                    onChange={(e) =>
                      setFormState({ ...formState, overview: e.target.value })
                    }
                    placeholder="Enter overview"
                    className="w-full px-3.5 py-2 bg-white border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:border-[#0A5C4C]"
                  />
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <label className="font-bold text-slate-700">
                      What Students Will Master (Checkpoints)
                    </label>
                    <button
                      type="button"
                      onClick={() =>
                        setFormState({
                          ...formState,
                          features: [...formState.features, ""],
                        })
                      }
                      className="text-[11px] font-bold text-[#0A5C4C] hover:underline inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Add Checkpoint</span>
                    </button>
                  </div>

                  <div className="space-y-2">
                    {formState.features.map((feat, idx) => (
                      <div key={idx} className="flex items-center gap-2">
                        <input
                          type="text"
                          value={feat}
                          onChange={(e) => {
                            const next = [...formState.features];
                            next[idx] = e.target.value;
                            setFormState({ ...formState, features: next });
                          }}
                          placeholder="Enter checkpoint"
                          className="flex-1 px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:border-[#0A5C4C]"
                        />
                        <button
                          type="button"
                          onClick={() =>
                            setFormState({
                              ...formState,
                              features: formState.features.filter(
                                (_, i) => i !== idx,
                              ),
                            })
                          }
                          className="p-2 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-rose-50 cursor-pointer"
                          title="Remove outcome"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* 4. Curriculum Breakdown (Syllabus Modules) */}
              <div className="space-y-3 p-4 sm:p-5 rounded-2xl bg-slate-50/70 border border-slate-200/80">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5 font-extrabold text-slate-800 uppercase tracking-wider text-[11px] font-mono">
                    <Layers className="w-3.5 h-3.5 text-[#0A5C4C]" />
                    <span>4. Curriculum Breakdown (Modules &amp; Topics)</span>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      setFormState({
                        ...formState,
                        syllabus: [
                          ...formState.syllabus,
                          {
                            title: "",
                            description: "",
                            hours: undefined,
                            topicsText: "",
                          },
                        ],
                      })
                    }
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#EAF5F2] text-[#0A5C4C] font-bold text-[11px] hover:bg-[#d8ede7] cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add Module</span>
                  </button>
                </div>

                <div className="space-y-3">
                  {formState.syllabus.map((mod, idx) => (
                    <div
                      key={idx}
                      className="p-3.5 rounded-xl bg-white border border-slate-200 space-y-2.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[11px] font-extrabold text-[#0A5C4C] font-mono">
                          UNIT {idx + 1}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            setFormState({
                              ...formState,
                              syllabus: formState.syllabus.filter(
                                (_, i) => i !== idx,
                              ),
                            })
                          }
                          className="text-slate-400 hover:text-rose-600 p-1 rounded cursor-pointer"
                          title="Delete module"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-4 gap-2.5">
                        <div className="sm:col-span-3">
                          <label className="text-[11px] font-bold text-slate-600 block mb-0.5">
                            Module Title
                          </label>
                          <input
                            type="text"
                            value={mod.title}
                            onChange={(e) => {
                              const next = [...formState.syllabus];
                              next[idx] = {
                                ...next[idx],
                                title: e.target.value,
                              };
                              setFormState({ ...formState, syllabus: next });
                            }}
                            placeholder="Enter module title"
                            className="w-full px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-800"
                          />
                        </div>
                        <div>
                          <label className="text-[11px] font-bold text-slate-600 block mb-0.5">
                            Est. Hours
                          </label>
                          <input
                            type="number"
                            min={1}
                            value={mod.hours ?? ""}
                            onChange={(e) => {
                              const next = [...formState.syllabus];
                              next[idx] = {
                                ...next[idx],
                                hours: e.target.value
                                  ? Number(e.target.value)
                                  : undefined,
                              };
                              setFormState({ ...formState, syllabus: next });
                            }}
                            placeholder="Enter hours"
                            className="w-full px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-800"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="text-[11px] font-bold text-slate-600 block mb-0.5">
                          Module Summary
                        </label>
                        <input
                          type="text"
                          value={mod.description}
                          onChange={(e) => {
                            const next = [...formState.syllabus];
                            next[idx] = {
                              ...next[idx],
                              description: e.target.value,
                            };
                            setFormState({ ...formState, syllabus: next });
                          }}
                          placeholder="Enter module summary"
                          className="w-full px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-800"
                        />
                      </div>

                      <div>
                        <label className="text-[11px] font-bold text-slate-600 block mb-0.5">
                          Bullet Topics (one per line)
                        </label>
                        <textarea
                          rows={2}
                          value={mod.topicsText}
                          onChange={(e) => {
                            const next = [...formState.syllabus];
                            next[idx] = {
                              ...next[idx],
                              topicsText: e.target.value,
                            };
                            setFormState({ ...formState, syllabus: next });
                          }}
                          placeholder="Enter topics (one per line)"
                          className="w-full px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-800"
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* 5. Connected Course Mentors Dropdown (Default: None) */}
              <div className="space-y-2 p-4 sm:p-5 rounded-2xl bg-slate-50/70 border border-slate-200/80">
                <label className="font-extrabold text-slate-800 uppercase tracking-wider text-[11px] font-mono block">
                  5. Connected Course Mentors
                </label>
                <MultiFormSelect
                  values={formState.instructorIds}
                  onChange={(nextIds) =>
                    setFormState({ ...formState, instructorIds: nextIds })
                  }
                  noneLabel="None"
                  className="bg-white"
                  options={(dbTutors || []).map((tutor) => ({
                    value: tutor._id,
                    label: tutor.name,
                    description: tutor.subject || tutor.title || "Instructor",
                  }))}
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsFormOpen(false)}
                  className="px-4 py-2.5 border border-slate-200 text-slate-700 text-xs font-bold rounded-xl hover:bg-slate-50 transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="px-5 py-2.5 bg-[#0A5C4C] hover:bg-[#08483B] text-white text-xs font-bold rounded-xl shadow-xs transition-colors cursor-pointer inline-flex items-center gap-1.5 disabled:opacity-60"
                >
                  {isSaving && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  <span>
                    {formMode === "edit"
                      ? "Save Program Details"
                      : "Create Program"}
                  </span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* --- DELETE CONFIRMATION MODAL --- */}
      {deletingProgram && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-sm w-full p-6 border border-slate-200 shadow-2xl text-center animate-in fade-in zoom-in-95">
            <div className="w-12 h-12 rounded-full bg-rose-50 text-rose-600 flex items-center justify-center mx-auto mb-3">
              <AlertTriangle className="w-6 h-6" />
            </div>
            <h3 className="text-base font-bold text-slate-900">
              Delete Program
            </h3>
            <p className="text-xs text-slate-500 mt-1">
              Are you sure you want to delete{" "}
              <strong className="text-slate-800">{deletingProgram.name}</strong>
              ? This removes the course pathway from MongoDB and unlinks
              connected subjects and instructors.
            </p>

            <div className="flex items-center justify-center gap-3 mt-6">
              <button
                type="button"
                onClick={() => setDeletingProgram(null)}
                className="px-4 py-2 border border-slate-200 text-slate-700 text-xs font-bold rounded-xl hover:bg-slate-50 transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={deleteMutation.isPending}
                onClick={handleDeleteConfirm}
                className="px-5 py-2 bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold rounded-xl shadow-xs transition-colors cursor-pointer disabled:opacity-60"
              >
                {deleteMutation.isPending ? "Deleting..." : "Delete Program"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
