import { format, parseISO } from "date-fns";

// Strings go through `parseISO`, which reads a date-only "2024-05-01" as local
// time. `new Date("2024-05-01")` reads it as UTC midnight, which shows the
// previous day (and month) west of Greenwich.
const toDate = (value: Date | string) =>
  typeof value === "string" ? parseISO(value) : value;

/** "01 May 2024" */
export const formatDate = (value: Date | string) =>
  format(toDate(value), "dd MMM yyyy");

/** "May 2024" */
export const formatMonth = (value: Date | string) =>
  format(toDate(value), "MMM yyyy");
