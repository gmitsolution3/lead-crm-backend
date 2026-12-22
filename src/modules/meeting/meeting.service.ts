import crypto from "crypto";
import { google } from "googleapis";
import { getSmtpFrom, getSmtpFromEmail, transporter } from "../../config/mail";
import { AppError } from "../../utils/AppError";
import { LeadModel } from "../lead/lead.model";
import { LeadMeetingModel } from "./meeting.model";
import {
  getMeetingInviteHtml,
  getMeetingInviteText,
  getMeetingLogoAttachment,
} from "./meeting.template";

export const isGoogleCalendarConfigured = () =>
  Boolean(
    process.env.GOOGLE_CLIENT_ID &&
      process.env.GOOGLE_CLIENT_SECRET &&
      process.env.GOOGLE_REFRESH_TOKEN,
  );

const formatIcsDate = (d: Date) =>
  d.toISOString().replace(/[-:]/g, "").split(".")[0] + "Z";

const buildIcsInvite = (params: {
  uid: string;
  title: string;
  description: string;
  meetLink: string;
  start: Date;
  end: Date;
  organizerEmail: string;
  attendeeEmail: string;
}) => {
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//GM Lead Generator//Meeting//EN",
    "METHOD:REQUEST",
    "BEGIN:VEVENT",
    `UID:${params.uid}`,
    `DTSTAMP:${formatIcsDate(new Date())}`,
    `DTSTART:${formatIcsDate(params.start)}`,
    `DTEND:${formatIcsDate(params.end)}`,
    `SUMMARY:${params.title}`,
    `DESCRIPTION:${params.description}\\nJoin Google Meet: ${params.meetLink}`,
    `LOCATION:${params.meetLink}`,
    `ORGANIZER:mailto:${params.organizerEmail}`,
    `ATTENDEE;RSVP=TRUE:mailto:${params.attendeeEmail}`,
    "END:VEVENT",
    "END:VCALENDAR",
  ];
  return lines.join("\r\n");
};

const createGoogleCalendarMeetEvent = async (params: {
  title: string;
  description: string;
  start: Date;
  end: Date;
  attendeeEmail: string;
}) => {
  const oauth2Client = new google.auth.OAuth2(
    process.env.GOOGLE_CLIENT_ID,
    process.env.GOOGLE_CLIENT_SECRET,
  );
  oauth2Client.setCredentials({
    refresh_token: process.env.GOOGLE_REFRESH_TOKEN,
  });

  const calendar = google.calendar({ version: "v3", auth: oauth2Client });
  const res = await calendar.events.insert({
    calendarId: process.env.GOOGLE_CALENDAR_ID || "primary",
    conferenceDataVersion: 1,
    sendUpdates: "none",
    requestBody: {
      summary: params.title,
      description: params.description,
      start: { dateTime: params.start.toISOString() },
      end: { dateTime: params.end.toISOString() },
      attendees: [{ email: params.attendeeEmail }],
      conferenceData: {
        createRequest: {
          requestId: crypto.randomUUID(),
          conferenceSolutionKey: { type: "hangoutsMeet" },
        },
      },
    },
  });

  const meetLink =
    res.data.hangoutLink ||
    res.data.conferenceData?.entryPoints?.find((e) => e.entryPointType === "video")
      ?.uri ||
    "";

  if (!meetLink) {
    throw new AppError(
      500,
      "Google Calendar created the event but did not return a Meet link.",
    );
  }

  return { meetLink, calendarEventId: res.data.id || undefined };
};

export const createAndSendMeeting = async (params: {
  leadId: string;
  email: string;
  scheduledAt: string | number;
  durationMinutes?: number;
  title?: string;
  notes?: string;
  manualMeetLink?: string;
  createdBy?: { userId?: string; name?: string; email?: string };
}) => {
  const lead = await LeadModel.findOne({ leadId: params.leadId });
  if (!lead) {
    throw new AppError(404, "Lead not found");
  }

  const start = new Date(params.scheduledAt);
  if (isNaN(start.getTime())) {
    throw new AppError(400, "Invalid meeting date/time");
  }

  const durationMinutes = Math.max(15, Number(params.durationMinutes) || 30);
  const end = new Date(start.getTime() + durationMinutes * 60_000);
  const title = params.title?.trim() || `Meeting with ${lead.name}`;
  const description = params.notes?.trim() || `Scheduled online meeting with ${lead.name}.`;

  const customMeetLink = params.manualMeetLink?.trim() || "";
  let meetLink = customMeetLink;
  let calendarEventId: string | undefined;

  if (!meetLink) {
    if (!isGoogleCalendarConfigured()) {
      throw new AppError(
        400,
        "Google Calendar auto-generation is not configured. Please provide a custom meeting link or configure GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET, and GOOGLE_REFRESH_TOKEN.",
      );
    }
    const created = await createGoogleCalendarMeetEvent({
      title,
      description,
      start,
      end,
      attendeeEmail: params.email.trim(),
    });
    meetLink = created.meetLink;
    calendarEventId = created.calendarEventId;
  }

  const organizerEmail = getSmtpFromEmail();
  const formattedTime = start.toLocaleString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });

  const ics = buildIcsInvite({
    uid: `${crypto.randomUUID()}@gm-lead-crm`,
    title,
    description,
    meetLink,
    start,
    end,
    organizerEmail,
    attendeeEmail: params.email.trim(),
  });

  const recipientEmail = params.email.trim();

  await transporter.sendMail({
    from: getSmtpFrom("GM IT Solution"),
    to: recipientEmail,
    subject: `${title} — ${formattedTime}`,
    text: getMeetingInviteText({
      leadName: lead.name,
      title,
      formattedTime,
      durationMinutes,
      meetLink,
      notes: params.notes?.trim(),
    }),
    html: getMeetingInviteHtml({
      leadName: lead.name,
      recipientEmail,
      title,
      formattedTime,
      durationMinutes,
      meetLink,
      notes: params.notes?.trim(),
    }),
    attachments: getMeetingLogoAttachment(),
    icalEvent: {
      filename: "invite.ics",
      method: "REQUEST",
      content: ics,
    },
  });

  const meeting = await LeadMeetingModel.create({
    leadId: lead.leadId,
    groupId: lead.groupId,
    email: params.email.trim(),
    title,
    scheduledAt: start,
    durationMinutes,
    meetLink,
    calendarEventId,
    notes: params.notes?.trim(),
    createdBy: params.createdBy,
  });

  await LeadModel.updateOne(
    { leadId: lead.leadId },
    {
      $push: {
        notes: {
          noteId: crypto.randomUUID(),
          content: `Scheduled Google Meet for ${formattedTime} (${params.email.trim()}): ${meetLink}`,
          createdAt: Date.now(),
          createdBy: params.createdBy || {},
        },
      },
      $set: { updatedAt: Date.now() },
    },
  );

  return meeting;
};

export const getMeetingsForLead = async (leadId: string) =>
  LeadMeetingModel.find({ leadId }).sort({ scheduledAt: -1 }).lean();
