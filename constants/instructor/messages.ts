export const INSTRUCTOR_MESSAGES_CONFIG = {
  title: "Messages",
  loadingText: "Loading messages...",
  liveLabel: "Live",
  offlineLabel: "Offline",
  searchPlaceholder: "Search enrolled students...",
  fallbackInstructorEmail: "instructor@funandlearn.edu",
  studentRoleBadge: "Student",
  selectStudentPrompt: "Select a student to start messaging.",
  emptyTitle: "No Enrolled Students Yet",
  emptyDescription:
    "Students enrolled in your connected programs will automatically appear here for real-time chat.",
} as const;

export interface InstructorStudentThread {
  roomId: string;
  studentName: string;
  studentEmail: string;
  courses: string[];
}

export const INSTRUCTOR_MESSAGES_EXTRA_COPY = {
  emptyConversationPrefix: "Start chatting with",
  messageInputPrefix: "Message",
  youLabel: "You",
  typingSuffix: "is typing...",
} as const;
