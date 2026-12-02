/**
 * SRS Central Domain Types
 */

export type UserRole =
  | "student"
  | "admin"
  | "coordinator"
  | "finance_manager"
  | "content_manager"
  | "tutor"
  | "instructor";

export const SESSION_DURATION_MS = 24 * 60 * 60 * 1000; // 1 day limit in milliseconds (86,400,000 ms)

export interface UserSession {
  _id: string;
  name: string;
  email: string;
  role: UserRole;
  studentId?: string;
  grade?: string;
  phone?: string;
  avatar?: string;
  token?: string;
  redirectUrl?: string;
  assignedCourses?: string[];
  createdAt?: number;
  expiresAt?: number;
}

export interface ApiResponse<T> {
  con?: boolean;
  success?: boolean;
  msg?: string;
  message?: string;
  data?: T;
  result?: T;
}

export interface ProgramItem {
  _id: string;
  title: string;
  slug?: string;
  subject?: string;
  subjectId?: string | { _id: string; name?: string; code?: string };
  subjectIds?: Array<string | { _id: string; name?: string; code?: string }>;
  curriculum?: string;
  category?: string;
  gradeLevel?: string;
  level?: string;
  format?: string;
  description?: string;
  headline?: string;
  overview?: string;
  tuitionFee?: number;
  price?: number;
  currency?: string;
  priceCurrency?: string;
  priceText?: string;
  duration?: string;
  scheduleOptions?: string;
  thumbnail?: string;
  iconName?: string;
  tutorName?: string;
  tutorRole?: string;
  tutorAvatar?: string;
  tutorId?: string;
  instructorIds?: Array<string | { _id: string; name?: string }>;
  lessonsCount?: number;
  subjectsCount?: number;
  features?: string[];
  progress?: number;
  status?: "active" | "draft" | "archived";
  isActive?: boolean;
  syllabus?: {
    moduleNumber?: number;
    title: string;
    desc?: string;
    description?: string;
    hours?: number;
    topics?: string[];
    status?: "pending" | "in_progress" | "completed";
  }[];
  createdAt?: string;
  updatedAt?: string;
}

export interface SubjectItem {
  _id: string;
  name?: string;
  title?: string;
  code: string;
  description: string;
  category?: string;
  programId?: string | { _id: string; title: string };
  programIds?: Array<string | { _id: string; title?: string; slug?: string }>;
  programTitle?: string;
  gradeLevel?: string;
  color?: string;
  icon?: string;
  iconName?: string;
  programsCount?: number;
  status?: "active" | "archived";
  createdAt?: string;
  updatedAt?: string;
}

export interface SubjectPayload {
  name: string;
  title?: string;
  code: string;
  description: string;
  category?: string;
  programId?: string;
  programIds?: string[];
  gradeLevel?: string;
  color?: string;
  icon?: string;
  iconName?: string;
  programsCount?: number;
  status?: "active" | "archived";
}

export interface TutorItem {
  _id: string;
  name: string;
  email?: string;
  title?: string;
  role?: string;
  subject?: string;
  bio?: string;
  avatar?: string;
  specialization?: string[];
  programIds?: Array<string | { _id: string; title?: string; slug?: string }>;
  subjectIds?: Array<string | { _id: string; name?: string; code?: string }>;
  userId?: string;
  education?: string;
  languages?: string[];
  gradeRange?: string;
  experienceYears?: number;
  rating?: number;
  hourlyRate?: number;
  activeStudents?: number;
  availability?: string[];
  sessionIncludes?: string[];
  phone?: string;
  status?: "active" | "inactive";
  isActive?: boolean;
}

export interface EnrollmentItem {
  _id: string;
  studentId: string;
  studentName?: string;
  studentEmail?: string;
  programId: string | { _id: string; title: string; tuitionFee?: number; thumbnail?: string };
  programTitle: string;
  className?: string;
  level?: string;
  section?: string;
  fbMessengerName?: string;
  codingExperience?: string;
  advisorId?: string | { _id: string; name: string; avatar?: string; title?: string };
  advisorName?: string;
  advisorAvatar?: string;
  status: "pending" | "approved" | "rejected" | "completed";
  paymentMethod:
    | "KBZ Pay"
    | "KBZ Mobile Banking"
    | "AYA Pay"
    | "AYA Mobile Banking"
    | "KBZPay"
    | "CB Pay"
    | "Wave Pay"
    | "Bank Transfer";
  paymentSlipUrl?: string;
  paymentDate: string;
  transactionId?: string;
  amountPaid: number;
  progressPercent: number;
  progress?: number;
  completedLessons?: number;
  totalLessons?: number;
  certificateCode?: string;
  certificateIssuedAt?: string;
  notes?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface ScheduleItem {
  _id: string;
  studentId?: string;
  programId?: string | { _id: string; title?: string };
  tutorId?: string | { _id: string; name?: string };
  courseCode: string;
  courseTitle: string;
  dayIndex?: number;
  dayLabel?: string;
  dayOfWeek?: "Mon" | "Tue" | "Wed" | "Thu" | "Fri" | "Sat" | "Sun";
  dayDate?: string;
  startTime: string;
  endTime: string;
  startHour?: number;
  durationHours?: number;
  section: string;
  teachingType: "LECT" | "LAB" | "TUTORIAL";
  buildingRoom: string;
  tutorName?: string;
  status?: "scheduled" | "completed" | "cancelled";
}

export interface AssignmentItem {
  _id: string;
  studentId?: string;
  courseId?: string;
  programId?: string;
  course?: string;
  courseTitle: string;
  title: string;
  topic?: string;
  description?: string;
  referenceUrl?: string;
  attachmentUrl?: string;
  attachmentName?: string;
  meta?: string;
  maxPoints?: number;
  dueDate: string;
  advisorName: string;
  advisorId?: string;
  status: "assigned" | "missing" | "done" | "pending" | "submitted" | "graded" | "late";
  submissionLink?: string;
  submissionAttachment?: string;
  submissionNotes?: string;
  submittedAt?: string;
  grade?: string;
  feedback?: string;
  submissions?: Array<{
    _id?: string;
    studentId?: string;
    studentName: string;
    studentEmail?: string;
    reportLink?: string;
    reportFileUrl?: string;
    notes?: string;
    submittedAt?: string;
    gradedAt?: string;
    status?: "submitted" | "reviewed";
    score?: string;
    feedback?: string;
  }>;
  createdAt?: string;
}

export interface LibraryItem {
  _id: string;
  title: string;
  courseTitle: string;
  fileType: "pdf" | "document" | "image" | "video";
  fileUrl: string;
  fileSize?: string;
  uploadedBy?: string;
  savedByStudents?: string[];
  isSaved?: boolean;
  createdAt?: string;
}

export type AccountRole =
  | "student"
  | "admin"
  | "coordinator"
  | "finance_manager"
  | "content_manager";

export interface StudentListItem {
  _id: string;
  studentId?: string;
  name: string;
  email: string;
  role: AccountRole;
  grade?: string;
  phone?: string;
  avatar?: string;
  enrolledCourses?: Array<{ _id: string; title: string; subject?: string }>;
  enrollmentsCount?: number;
  status?: "active" | "suspended";
  createdAt: string;
}

export interface StaffAccountItem {
  _id: string;
  name: string;
  email: string;
  phone?: string;
  avatar?: string;
  role: "admin" | "coordinator" | "finance_manager" | "content_manager";
  status?: "active" | "suspended";
  createdAt?: string;
  updatedAt?: string;
}

export interface CreateStaffPayload {
  name: string;
  email: string;
  password?: string;
  phone?: string;
  role: "admin" | "coordinator" | "finance_manager" | "content_manager";
  status?: "active" | "suspended";
}

export interface UpdateStaffPayload {
  name?: string;
  email?: string;
  password?: string;
  phone?: string;
  role?: "admin" | "coordinator" | "finance_manager" | "content_manager";
  status?: "active" | "suspended";
}

export interface ConsultationItem {
  _id: string;
  requestCode: string;
  fullName: string;
  email: string;
  phone: string;
  grade: string;
  programId?: string;
  programTitle: string;
  preferredDate: string;
  preferredTime: string;
  timezone?: string;
  notes?: string;
  status: "pending" | "complete";
  isRead: boolean;
  createdAt: string;
  updatedAt?: string;
}

export interface CreateConsultationPayload {
  fullName: string;
  email: string;
  phone: string;
  grade: string;
  programId?: string;
  programTitle: string;
  preferredDate: string;
  preferredTime: string;
  timezone?: string;
  notes?: string;
}

export interface UpdateConsultationPayload {
  status?: "pending" | "complete";
  isRead?: boolean;
  notes?: string;
  preferredDate?: string;
  preferredTime?: string;
}

export type ActivityCategory =
  | "Role"
  | "Payment"
  | "Consultation"
  | "User"
  | "Program"
  | "Subject"
  | "Tutor"
  | "Schedule";

export type ActivityResult =
  | "Approved"
  | "Completed"
  | "Created"
  | "Updated"
  | "Rejected"
  | "Deleted"
  | "Pending";

export interface ActivityLogItem {
  _id: string;
  eventCode: string;
  event: string;
  record: string;
  actorId?: string;
  actorName: string;
  actorRole: string;
  category: ActivityCategory;
  result: ActivityResult;
  details: string;
  createdAt: string;
}

export type PlatformPostType = "activity" | "achievement" | "resource";

export interface PlatformPostItem {
  _id: string;
  type: PlatformPostType;
  title: string;
  slug: string;
  category: string;
  summary: string;
  content: string;
  imageUrl?: string;
  eventDate?: string;
  metricBadge?: string;
  externalUrl?: string;
  isPublished: boolean;
  createdAt: string;
  updatedAt?: string;
}

export interface CreatePlatformPostPayload {
  type: PlatformPostType;
  title: string;
  category?: string;
  summary?: string;
  content?: string;
  imageUrl?: string;
  eventDate?: string;
  metricBadge?: string;
  externalUrl?: string;
  isPublished?: boolean;
}

export interface SiteContactInfo {
  _id?: string;
  email: string;
  phone: string;
  address: string;
  officeHours: string;
  facebookUrl?: string;
  telegramUrl?: string;
  youtubeUrl?: string;
  tiktokUrl?: string;
  note?: string;
}
