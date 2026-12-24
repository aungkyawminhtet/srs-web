export type CommunicationChannel = "In-app" | "Email" | "SMS";
export type CommunicationStatus = "Delivered" | "Bounced" | "Scheduled";

export interface DeliveryMessage {
  id: string;
  subject: string;
  recipient: string;
  channel: CommunicationChannel;
  sentAt: string;
  status: CommunicationStatus;
  body: string;
}

export interface ComposeMessageFormState {
  subject: string;
  recipient: string;
  channel: CommunicationChannel;
  body: string;
}

export interface QuickReplyTemplate {
  id: string;
  label: string;
  subject: string;
  channel: CommunicationChannel;
  body: string;
}

export const COMMUNICATION_CHANNEL_FILTER_OPTIONS = [
  { value: "all", label: "All Channels" },
  { value: "Email", label: "Email" },
  { value: "In-app", label: "In-app" },
  { value: "SMS", label: "SMS" },
];

export const COMMUNICATION_CHANNEL_OPTIONS: Array<{
  value: CommunicationChannel;
  label: string;
}> = [
  { value: "Email", label: "Email" },
  { value: "In-app", label: "In-app" },
  { value: "SMS", label: "SMS" },
];

export const COMMUNICATION_STATUS_FILTER_OPTIONS = [
  { value: "all", label: "All" },
  { value: "Delivered", label: "Delivered" },
  { value: "Bounced", label: "Bounced" },
  { value: "Scheduled", label: "Scheduled" },
];

export const COMMUNICATION_QUICK_TEMPLATES: QuickReplyTemplate[] = [
  {
    id: "welcome",
    label: "Enrollment Welcome",
    subject: "Welcome to your upcoming program session",
    channel: "Email",
    body: "Hello! Your enrollment has been verified and your weekly class schedule is now available in your student dashboard.",
  },
  {
    id: "reminder",
    label: "Session Reminder",
    subject: "Upcoming live class reminder",
    channel: "In-app",
    body: "Friendly reminder that your scheduled live class begins today. Please check your dashboard for the classroom link and materials.",
  },
  {
    id: "payment",
    label: "Payment Follow-up",
    subject: "Tuition receipt verification update",
    channel: "Email",
    body: "We received your tuition submission. Please reach out if you need assistance uploading a clearer payment slip.",
  },
];

export const COMMUNICATION_TABLE_HEADERS = [
  { key: "message", label: "Message", align: "left" as const },
  { key: "recipient", label: "Recipient", align: "left" as const },
  { key: "channel", label: "Channel", align: "left" as const },
  { key: "sentAt", label: "Sent At", align: "left" as const },
  { key: "status", label: "Status", align: "left" as const },
  { key: "actions", label: "Actions", align: "right" as const },
];

export const COMMUNICATION_EMPTY_COPY = {
  pageTitle: "Communications",
  newMessageButton: "New Message",
  searchPlaceholder: "Search subject or recipient...",
  emptyTableText: "No messages match your filters.",
  sentNotice: "Message sent and recorded in delivery history.",
} as const;

export const INITIAL_COMMUNICATION_MESSAGES: DeliveryMessage[] = [];

export function createDefaultComposeForm(): ComposeMessageFormState {
  return {
    subject: "",
    recipient: "",
    channel: "Email",
    body: "",
  };
}

export function getCommunicationStatusBadgeClass(
  status: CommunicationStatus
): string {
  if (status === "Delivered") return "bg-emerald-100 text-emerald-800";
  if (status === "Bounced") return "bg-rose-100 text-rose-800";
  return "bg-amber-100 text-amber-800";
}
