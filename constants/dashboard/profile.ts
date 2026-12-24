export const STUDENT_GRADE_OPTIONS = [
  "Grade 3 - 5 (Elementary)",
  "Grade 6 - 8 (Middle School)",
  "Grade 9 - 10 (High School)",
  "Grade 11 - 12 (Advanced)",
  "Grade 3",
  "Grade 4",
  "Grade 5",
  "Grade 6",
  "Grade 7",
  "Grade 8",
  "Grade 9",
  "Grade 10",
  "Grade 11",
  "Grade 12",
  "College Pathway",
];

export const DEFAULT_STUDENT_GRADE = "Grade 9 - 10 (High School)";

export const STUDENT_PROFILE_COPY = {
  title: "My profile",
  photoLabel: "Profile Photo",
  photoFolder: "students",
  photoHelperText: "Optional. Upload or change your student photo anytime.",
  accountBadge: "Student Account",
  personalInfoHeading: "Personal Information",
  passwordHeading: "Change Password (Optional)",
  phonePlaceholder: "+95 9 123456789",
  saveButtonLabel: "Save Profile Changes",
  savingButtonLabel: "Saving Changes...",
  successMessage: "Profile details saved to database.",
  errors: {
    nameRequired: "Full name is required.",
    emailRequired: "Email address is required.",
    passwordLength: "New password must be at least 6 characters.",
    passwordMismatch: "New password and confirmation do not match.",
    updateFailed: "Failed to update profile.",
  },
} as const;
