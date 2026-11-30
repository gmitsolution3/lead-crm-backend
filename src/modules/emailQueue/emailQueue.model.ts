import { Schema, model } from "mongoose";

export interface IEmailQueueItem {
  batchId: string;
  leadId: string;
  to: string;
  subject: string;
  body: string;
  status: "pending" | "sent" | "failed";
  attempts: number;
  maxAttempts: number;
  nextRetryAt?: Date | null;
  lastError?: string;
  sentAt?: Date;
  createdBy?: string;
}

const emailQueueSchema = new Schema<IEmailQueueItem>(
  {
    batchId: { type: String, required: true, index: true },
    leadId: { type: String, required: true },
    to: { type: String, required: true },
    subject: { type: String, required: true },
    body: { type: String, required: true },
    status: {
      type: String,
      enum: ["pending", "sent", "failed"],
      default: "pending",
      index: true,
    },
    attempts: { type: Number, default: 0 },
    maxAttempts: { type: Number, default: 3 },
    nextRetryAt: { type: Date, default: null },
    lastError: { type: String },
    sentAt: { type: Date },
    createdBy: { type: String },
  },
  { timestamps: true }
);

export const EmailQueueModel = model<IEmailQueueItem>("EmailQueue", emailQueueSchema);
