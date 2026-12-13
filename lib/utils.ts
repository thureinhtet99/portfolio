import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export const escapeHtml = (value: string) =>
  value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

export const getGithubUsername = (githubUrl?: string | null) =>
  githubUrl?.replace(/\/+$/, "").split("/").pop() || "";

export const generateSlug = (title: string) => {
  return title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
};

/** Splits a delimited form field into trimmed, non-empty items. */
export const splitList = (value: string, separator = ",") =>
  value
    .split(separator)
    .map((item) => item.trim())
    .filter(Boolean);

/** Inverse of `splitList`, for filling a form field from a saved list. */
export const joinList = (items?: string[] | null, separator = ", ") =>
  items?.join(separator) ?? "";
