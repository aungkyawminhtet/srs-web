import { DEFAULT_SITE_CONTACT } from "@/constants/site";

export interface HelpFaqItem {
  q: string;
  a: string;
}

export const STUDENT_HELP_FAQS: HelpFaqItem[] = [
  {
    q: "How do I join a scheduled live class?",
    a: "Open the Schedule page and click on your class block to view the room details and click Join room.",
  },
  {
    q: "How do I enroll in a new course and pay tuition?",
    a: "Open Enrollment, select a program, transfer tuition via KBZPay, Wave Pay, CB Pay, or AYA Pay, and upload your receipt screenshot.",
  },
  {
    q: "Where can I find my Student ID or update my profile photo?",
    a: "Your Student ID is displayed in the top-right header. Click your profile menu and open Profile Details (or My profile in the sidebar) to upload your photo or edit personal details.",
  },
  {
    q: "How do I submit an assignment?",
    a: "Go to Assignments, click Submit next to the task, paste your solution link or attach your file, and submit for instructor grading.",
  },
];

export const STUDENT_HELP_CONFIG = {
  title: "Help",
  chatSupportLabel: "Chat with Support",
  chatSupportHref: "/dashboard/messages?advisor=Academic%20Support",
  faqHeading: "Frequently Asked Questions",
  contactHeading: "Send a Question",
  subjectLabel: "Subject",
  subjectPlaceholder: "Short summary of your issue",
  messageLabel: "Message",
  messagePlaceholder: "Describe how we can help...",
  submitLabel: "Send Question",
  submittedTitle: "Request submitted",
  sendAnotherLabel: "Send another message",
  supportEmail: DEFAULT_SITE_CONTACT.email,
  supportPhone: DEFAULT_SITE_CONTACT.formattedPhone,
  officeHours: DEFAULT_SITE_CONTACT.officeHours,
} as const;
