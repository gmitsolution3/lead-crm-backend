import { Schema, model } from "mongoose";

export interface ILeadMeeting {
  leadId: string;
  groupId?: string;
  email: string;
  title: string;
  scheduledAt: Date;
  durationMinutes: number;
  meetLink: string;
  calendarEventId?: string;
  notes?: string;
  createdBy?: {
    userId?: string;
    name?: string;
    email?: string;
  };
}

const leadMeetingSchema = new Schema<ILeadMeeting>(
  {
    leadId: { type: String, required: true, index: true },
    groupId: { type: String },
    email: { type: String, required: true },
    title: { type: String, required: true },
    scheduledAt: { type: Date, required: true },
    durationMinutes: { type: Number, default: 30 },
    meetLink: { type: String, required: true },
    calendarEventId: { type: String },
    notes: { type: String },
    createdBy: {
      userId: String,
      name: String,
      email: String,
    },
  },
  { timestamps: true },
);

export const LeadMeetingModel = model<ILeadMeeting>("LeadMeeting", leadMeetingSchema);
