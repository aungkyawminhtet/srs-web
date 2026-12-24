import { SITE_BRAND } from "./site";

export interface RegisterGradeOption {
  value: string;
  label: string;
}

export const AUTH_SHARED_COPY = {
  brandName: SITE_BRAND.name,
  backToWebsiteLabel: "Back to Website",
} as const;

export const LOGIN_COPY = {
  title: "Welcome back",
  subtitle:
    "Sign in to access your course outlines, assignments, and real-time communications.",
  googleIdleLabel: "Continue with Google",
  googleLoadingLabel: "Connecting Google...",
  dividerLabel: "or continue with email",
  emailLabel: "Email Address",
  emailPlaceholder: "name@example.com",
  passwordLabel: "Password",
  passwordPlaceholder: "••••••••",
  forgotPasswordLabel: "Forgot password?",
  forgotPasswordHref: "/forgot-password",
  submitIdleLabel: "Sign In to Account",
  submitLoadingLabel: "Signing in...",
  noAccountPrefix: "Don't have an account yet?",
  registerLinkLabel: "Register for free",
  registerHref: "/register",
  suspenseFallback: "Loading sign in...",
} as const;

export const LOGIN_MESSAGES = {
  sessionExpired:
    "Your session has expired (1-day limit reached). Please sign in again to continue.",
  adminRequired:
    "Administrator privileges required to access the Admin workspace. Please sign in with an Admin account.",
  instructorRequired:
    "Instructor privileges required to access the Instructor portal. Please sign in with a Teacher account.",
  defaultAuthError:
    "Authentication failed. Please check your credentials or Google account.",
  googleFailed: "Google Sign-In failed. Please try again.",
  missingCredentials: "Please enter both your email address and password.",
  invalidCredentials:
    "Invalid credentials. Please verify your email and password.",
  instructorSuccess: "Signed in as Instructor. Redirecting to portal...",
  studentSuccess:
    "Signed in successfully. Redirecting to student dashboard...",
  buildWorkspaceSuccess: (roleLabel: string) =>
    `Signed in as ${roleLabel}. Redirecting to workspace...`,
} as const;

export const REGISTER_GRADE_OPTIONS: RegisterGradeOption[] = [
  { value: "Grade 3 - 5 (Elementary)", label: "Grade 3 - 5" },
  { value: "Grade 6 - 8 (Middle School)", label: "Grade 6 - 8" },
  { value: "Grade 9 - 10 (High School)", label: "Grade 9 - 10" },
  { value: "Grade 11 - 12 (Advanced)", label: "Grade 11 - 12" },
  { value: "College Pathway", label: "College Pathway" },
];

export const DEFAULT_REGISTER_GRADE = "Grade 9 - 10 (High School)";

export const REGISTER_COPY = {
  title: "Create student account",
  subtitle:
    "Start your personalized learning journey with expert 1:1 mentorship and verified tutors.",
  googleIdleLabel: "Sign up with Google",
  googleLoadingLabel: "Connecting Google...",
  dividerLabel: "or register with email",
  nameLabel: "Full Name",
  namePlaceholder: "Name",
  emailLabel: "Email Address",
  emailPlaceholder: "Email",
  phoneLabel: "Phone Number",
  phonePlaceholder: "Phone",
  gradeLabel: "Grade / Level",
  passwordLabel: "Password",
  passwordPlaceholder: "Password",
  confirmPasswordLabel: "Confirm Password",
  confirmPasswordPlaceholder: "Repeat password",
  termsBrandName: SITE_BRAND.name,
  termsLabel: "Terms of Service",
  termsHref: "/terms",
  privacyLabel: "Privacy Policy",
  privacyHref: "/privacy",
  submitIdleLabel: "Create Student Account",
  submitLoadingLabel: "Creating Account...",
  alreadyHaveAccountPrefix: "Already have an account?",
  loginLinkLabel: "Sign in here",
  loginHref: "/login",
  suspenseFallback: "Loading registration...",
} as const;

export const REGISTER_TRUST_BADGES = {
  encrypted: "Safe & Encrypted",
  consultation: "Free Consultation Included",
} as const;

export const REGISTER_MESSAGES = {
  errorParamDefault:
    "Registration could not be completed. Please try again.",
  googleFailed: "Google Sign-Up failed. Please try again.",
  missingName: "Please enter your full name.",
  missingEmail: "Please enter your email address.",
  missingPhone: "Please enter your contact phone number.",
  shortPassword: "Password must be at least 6 characters long.",
  passwordMismatch:
    "Passwords do not match. Please verify both fields.",
  mustAcceptTerms:
    "Please accept the Terms of Service to create an account.",
  registerFailed: "Unable to register account. Please try again.",
  registerSuccess: "Account created and saved successfully!",
} as const;
