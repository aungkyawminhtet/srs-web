export const GRADE_OPTIONS = [
  "Grades K–4 (Elementary)",
  "Grades 5–6 (Upper elementary)",
  "Grades 7–8 (Middle school)",
  "Grade 9 (High school)",
  "Grade 10 (High school)",
  "Grade 11 (High school)",
  "Grade 12 (High school)",
  "College Pathway",
] as const;

export const DEFAULT_CONSULTATION_GRADE = "Grade 9 (High school)";

export const TIME_SLOTS = [
  "9:00 AM",
  "11:00 AM",
  "2:00 PM",
  "3:00 PM",
  "4:00 PM",
  "5:00 PM",
  "6:30 PM",
] as const;

export const DEFAULT_CONSULTATION_TIME = "4:00 PM";
export const DEFAULT_TIMEZONE_LABEL = "Local Time";

export const WEEKDAY_LABELS = [
  "Mon",
  "Tue",
  "Wed",
  "Thu",
  "Fri",
  "Sat",
  "Sun",
] as const;

export const MONTH_NAMES = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
] as const;

export const CONSULTATION_HERO = {
  eyebrow: "A SIMPLE START • FREE 20-MINUTE CONVERSATION",
  title: "Let's find their starting point.",
  description:
    "Tell us a little about your family and choose a time to talk. No payment, no pressure—just a helpful next step.",
} as const;

export const CONSULTATION_HIGHLIGHTS = {
  calendarTitle: "Choose a day",
  durationLabel: "20 minutes • Online video conversation",
  topicsHeading: "What We'll Talk About",
  topics: [
    "Your child's goals and current learning needs",
    "Programs, format and tutor matching",
    "Weekly schedule and study routine",
  ],
  attendanceNote:
    "Your child is welcome to join, but does not need to attend.",
} as const;

export const FALLBACK_PROGRAM_OPTION = {
  value: "general",
  label: "General Academic Consultation",
  description: "Discuss learning goals and tutor matching",
} as const;

export const CONSULTATION_FORM_COPY = {
  heading: "A little about your family",
  requiredNote: "Required fields are marked with an asterisk.",
  validationHeading: "One more detail to check",
  validationMessages: {
    fullName: "Please enter your full name.",
    email: "Please enter your email address.",
    phone: "Please enter your phone number.",
    grade:
      "Please select your child's grade before confirming your consultation.",
    agree: "Please agree to be contacted about this consultation.",
    submitError:
      "Could not submit consultation request. Please try again.",
  },
  submitLabel: "Confirm free consultation",
  submittingLabel: "Submitting...",
  noPaymentNote:
    "No payment required. Our team will reach out using your email or phone number.",
  privacyHref: "/contact#faq",
} as const;

export const CONSULTATION_CONFIRMATION_COPY = {
  title: "You're booked. We'll take the next step together.",
  bookAnotherLabel: "Book another consultation",
  exploreProgramsLabel: "Explore programs",
  exploreProgramsHref: "/programs",
} as const;
