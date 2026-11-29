import { MEANINGFUL_CONTACT_STATUSES } from "../lead/lead.constant";
import { TAdminTimeframe } from "./dashboard.types";

/**
 * Matches leads that represent a meaningful contact (customer actually reached/dealt with),
 * explicitly excluding unanswered 'called', 'invalid', and 'uncontacted' statuses.
 */
export const buildMeaningfulContactMatch = (start: number, end: number) => ({
  status: { $in: [...MEANINGFUL_CONTACT_STATUSES] },
  $or: [
    { lastMeaningfulContactAt: { $gte: start, $lte: end } },
    {
      lastMeaningfulContactAt: null,
      lastContactedAt: { $gte: start, $lte: end },
    },
    {
      lastMeaningfulContactAt: null,
      lastContactedAt: null,
      updatedAt: { $gte: start, $lte: end },
    },
  ],
});

/**
 * Matches any dial/outreach attempt (including unanswered 'called' and 'invalid').
 */
export const buildAttemptMatch = (start: number, end: number) => ({
  status: { $nin: ["uncontacted", null] },
  $or: [
    { lastContactedAt: { $gte: start, $lte: end } },
    { "notes.createdAt": { $gte: start, $lte: end } },
  ],
});

/**
 * Counts how many active moderators existed on or before a given day's end timestamp.
 */
export const getModeratorCountForDate = (
  endTimestamp: number,
  moderators: Array<{ createdAt?: Date | string | number }>,
): number => {
  const count = moderators.filter((m) => {
    if (!m.createdAt) return true;
    const createdMs =
      m.createdAt instanceof Date
        ? m.createdAt.getTime()
        : typeof m.createdAt === "number"
          ? m.createdAt
          : new Date(m.createdAt).getTime();
    return !isNaN(createdMs) ? createdMs <= endTimestamp : true;
  }).length;
  return Math.max(1, count);
};

export interface BucketConfig {
  key: string;
  label: string;
  subLabel: string;
  start: number;
  end: number;
  isCurrent?: boolean;
}

export const buildTimeframeBucketConfigs = (
  timeframe: TAdminTimeframe,
  now: Date,
): BucketConfig[] => {
  if (timeframe === "7d") {
    return Array.from({ length: 7 }, (_, i) => {
      const d = new Date(now);
      d.setDate(d.getDate() - (6 - i));
      const start = new Date(d.getFullYear(), d.getMonth(), d.getDate(), 0, 0, 0, 0).getTime();
      const end = start + 86400000 - 1;
      const dayName = d.toLocaleDateString("en-US", { weekday: "short" });
      const dayLabel = d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
      const isToday = i === 6;

      return {
        key: `day7_${i}`,
        label: isToday ? "Today" : dayName,
        subLabel: dayLabel,
        start,
        end,
        isCurrent: isToday,
      };
    });
  }

  if (timeframe === "1m") {
    return Array.from({ length: 30 }, (_, i) => {
      const d = new Date(now);
      d.setDate(d.getDate() - (29 - i));
      const start = new Date(d.getFullYear(), d.getMonth(), d.getDate(), 0, 0, 0, 0).getTime();
      const end = start + 86400000 - 1;
      const dayNum = d.getDate();
      const monthShort = d.toLocaleDateString("en-US", { month: "short" });
      const isToday = i === 29;

      return {
        key: `day30_${i}`,
        label: isToday ? "Today" : `${monthShort} ${dayNum}`,
        subLabel: `${dayNum}`,
        start,
        end,
        isCurrent: isToday,
      };
    });
  }

  if (timeframe === "3m") {
    // 12 Weeks
    return Array.from({ length: 12 }, (_, i) => {
      const daysBackStart = (11 - i) * 7;
      const daysBackEnd = daysBackStart - 6;

      const dStart = new Date(now);
      dStart.setDate(dStart.getDate() - daysBackStart);
      const start = new Date(dStart.getFullYear(), dStart.getMonth(), dStart.getDate(), 0, 0, 0, 0).getTime();

      const dEnd = new Date(now);
      dEnd.setDate(dEnd.getDate() - (daysBackEnd > 0 ? daysBackEnd : 0));
      const end = new Date(dEnd.getFullYear(), dEnd.getMonth(), dEnd.getDate(), 23, 59, 59, 999).getTime();

      const isCurrent = i === 11;
      const startFmt = dStart.toLocaleDateString("en-US", { month: "short", day: "numeric" });
      const endFmt = dEnd.toLocaleDateString("en-US", { month: "short", day: "numeric" });

      return {
        key: `week12_${i}`,
        label: isCurrent ? "This Wk" : `W${i + 1}`,
        subLabel: `${startFmt} - ${endFmt}`,
        start,
        end,
        isCurrent,
      };
    });
  }

  if (timeframe === "6m") {
    return Array.from({ length: 6 }, (_, i) => {
      const d = new Date(now.getFullYear(), now.getMonth() - (5 - i), 1);
      const start = d.getTime();
      const nextMonth = new Date(d.getFullYear(), d.getMonth() + 1, 1);
      const end = nextMonth.getTime() - 1;

      const monthName = d.toLocaleDateString("en-US", { month: "short" });
      const yearStr = d.getFullYear().toString();
      const isCurrent = i === 5;

      return {
        key: `month6_${i}`,
        label: isCurrent ? `${monthName} (Now)` : monthName,
        subLabel: yearStr,
        start,
        end,
        isCurrent,
      };
    });
  }

  // 1y = 12 Months
  return Array.from({ length: 12 }, (_, i) => {
    const d = new Date(now.getFullYear(), now.getMonth() - (11 - i), 1);
    const start = d.getTime();
    const nextMonth = new Date(d.getFullYear(), d.getMonth() + 1, 1);
    const end = nextMonth.getTime() - 1;

    const monthName = d.toLocaleDateString("en-US", { month: "short" });
    const yearStr = d.getFullYear().toString().slice(-2);
    const isCurrent = i === 11;

    return {
      key: `month12_${i}`,
      label: isCurrent ? `${monthName} (Now)` : monthName,
      subLabel: `'${yearStr}`,
      start,
      end,
      isCurrent,
    };
  });
};
