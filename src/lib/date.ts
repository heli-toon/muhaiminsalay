const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

const toUtcDate = (createdAt: { seconds: number }): Date | null => {
  const date = new Date(createdAt.seconds * 1000);
  return Number.isNaN(date.getTime()) ? null : date;
};

/**
 * Formats Firestore timestamps in UTC so server-rendered markup and client
 * hydration always produce the same text regardless of the visitor timezone.
 */
export const formatBlogDate = (createdAt: { seconds: number }): string => {
  const date = toUtcDate(createdAt);
  if (!date) return "";

  return `${WEEKDAYS[date.getUTCDay()]} ${MONTHS[date.getUTCMonth()]} ${String(
    date.getUTCDate()
  ).padStart(2, "0")} ${date.getUTCFullYear()}`;
};

export const formatBlogDateShort = (createdAt: { seconds: number }): string => {
  const date = toUtcDate(createdAt);
  if (!date) return "";

  return `${MONTHS[date.getUTCMonth()]} ${date.getUTCDate()}, ${date.getUTCFullYear()}`;
};
