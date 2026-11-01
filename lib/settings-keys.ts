// Client-safe: the admin forms import these, so keep database code out of this file.
// Keys of the `setting` table, shared by the admin forms and the public pages.
export const SETTINGS_KEYS = {
  PROFILE_IMAGE: "profileImage",
  RESUME: "resume",
  RESIDENCE: "residence",
  RESIDENCE_LAT: "residenceLat",
  RESIDENCE_LNG: "residenceLng",
  AVAILABLE: "available",
  GITHUB_URL: "githubUrl",
  FACEBOOK_URL: "facebookUrl",
  LINKEDIN_URL: "linkedinUrl",
  EMAIL_URL: "emailUrl",
  BOOKING_URL: "bookingUrl",
  ABOUT_ME: "aboutMe",
  INTRO: "intro",
  ROLES: "roles",
  SITE_VIEWS: "siteViews",
  CHAT_ENABLED: "chatEnabled",
  CHAT_MONTHLY_BUDGET_USD: "chatMonthlyBudgetUsd",
  CHAT_DAILY_BUDGET_USD: "chatDailyBudgetUsd",
} as const;
