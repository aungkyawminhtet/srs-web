export const INSTRUCTOR_PROFILE_COPY = {
  title: "My profile",
  publicPageButtonLabel: "View Public Tutor Page",
  photoLabel: "Instructor Photo",
  photoFolder: "instructors",
  photoHelperText: "Upload or update your profile photo.",
  accountBadgeLabel: "Instructor Account",
  fullNameLabel: "Full Name",
  fullNamePlaceholder: "Enter full name",
  emailLabel: "Email Address",
  emailPlaceholder: "Enter email",
  phoneLabel: "Phone Number",
  phonePlaceholder: "Enter phone number",
  passwordLabel: "New Password (Optional)",
  passwordPlaceholder: "Min 6 characters to change",
  saveAccountLabel: "Save Account",
  savingAccountLabel: "Saving...",
  accountUpdatedMessage: "Instructor account updated.",
  publicSettingsHeading: "Public Tutor Page Settings",
  publicSettingsDescription:
    'Manage your mentor bio and "Typical availability" schedule shown on your public profile.',
  bioLabel: "Mentor Bio",
  bioPlaceholder: "Enter mentor bio",
  availabilityHeading: "Typical Availability",
  addSlotLabel: "Add Slot",
  emptyAvailabilityText:
    'No weekly slots added yet. Click "Add Slot" to publish your teaching schedule.',
  slotPlaceholder: "Enter availability slot",
  savePublicSettingsLabel: "Save Public Page Settings",
  publicSettingsUpdatedMessage:
    "Public tutor page availability & highlights updated.",
} as const;

export const INSTRUCTOR_PROFILE_EXTRA_COPY = {
  availabilityBadge: "Typical Availability",
  removeSlotTitle: "Remove slot",
  updateFailedMessage: "Failed to update profile.",
  publicUpdateFailedMessage: "Failed to update public tutor settings.",
} as const;
