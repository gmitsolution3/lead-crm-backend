import crypto from "crypto";
import { transporter } from "../../config/mail";
import { LeadModel } from "../lead/lead.model";
import { EmailQueueModel } from "./emailQueue.model";

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
let isProcessing = false;

const renderTemplate = (tpl: string, vars: Record<string, string>) =>
  tpl.replace(/\{\{(\w+)\}\}/g, (_, key) => vars[key] ?? "");

export const processPendingQueue = async (batchId?: string) => {
  if (isProcessing) return { processed: 0, skipped: true };
  isProcessing = true;
  let processed = 0;

  try {
    const now = new Date();
    const filter: Record<string, unknown> = {
      status: "pending",
      $or: [{ nextRetryAt: null }, { nextRetryAt: { $lte: now } }],
    };
    if (batchId) filter.batchId = batchId;

    const items = await EmailQueueModel.find(filter).sort({ createdAt: 1 }).limit(50);
    for (const item of items) {
      try {
        await transporter.sendMail({
          from: process.env.SMTP_FROM || process.env.SMTP_USER,
          to: item.to,
          subject: item.subject,
          text: item.body,
        });
        item.status = "sent";
        item.sentAt = new Date();
        item.lastError = undefined;
      } catch (err: any) {
        item.attempts += 1;
        item.lastError = err?.message || "Failed to send";
        if (item.attempts >= item.maxAttempts) {
          item.status = "failed";
        } else {
          item.nextRetryAt = new Date(Date.now() + item.attempts * 60_000);
        }
      }
      await item.save();
      processed++;
      await sleep(1500);
    }
  } finally {
    isProcessing = false;
  }
  return { processed, skipped: false };
};

export const enqueueEmails = async (params: {
  groupId?: string;
  leadIds?: string[];
  limit?: number;
  statusFilter?: string;
  subject: string;
  body: string;
  createdBy?: string;
}) => {
  const query: Record<string, unknown> = {
    email: { $exists: true, $nin: ["", null] },
  };
  if (params.leadIds?.length) {
    query.leadId = { $in: params.leadIds };
  } else if (params.groupId) {
    query.searchGroupId = params.groupId;
  }
  if (params.statusFilter && params.statusFilter !== "all") {
    query.status = params.statusFilter;
  }

  let cursor = LeadModel.find(query).select("leadId name email");
  if (params.limit && params.limit > 0) {
    cursor = cursor.limit(params.limit);
  }
  const leads = await cursor.lean();

  if (leads.length === 0) {
    return { batchId: null, queued: 0 };
  }

  const batchId = crypto.randomUUID();
  const docs = leads.map((lead: any) => {
    const vars = { name: lead.name || "there", email: lead.email || "" };
    return {
      batchId,
      leadId: lead.leadId,
      to: String(lead.email).trim(),
      subject: renderTemplate(params.subject, vars),
      body: renderTemplate(params.body, vars),
      status: "pending" as const,
      attempts: 0,
      maxAttempts: 3,
      createdBy: params.createdBy,
    };
  });

  await EmailQueueModel.insertMany(docs);
  // shortcut: in-process background worker; upgrade to cron/worker if batches exceed serverless timeout
  setImmediate(() => void processPendingQueue(batchId));

  return { batchId, queued: docs.length };
};

export const getBatchStatus = async (batchId: string) => {
  const items = await EmailQueueModel.find({ batchId })
    .select("leadId to status attempts maxAttempts lastError sentAt")
    .sort({ createdAt: 1 })
    .lean();

  const counts = items.reduce(
    (acc, item) => {
      acc[item.status]++;
      return acc;
    },
    { pending: 0, sent: 0, failed: 0 }
  );

  return { batchId, total: items.length, ...counts, items };
};

export const retryFailedBatch = async (batchId: string) => {
  const res = await EmailQueueModel.updateMany(
    { batchId, status: "failed" },
    { $set: { status: "pending", attempts: 0, nextRetryAt: null } }
  );
  if (res.modifiedCount > 0) {
    setImmediate(() => void processPendingQueue(batchId));
  }
  return { retried: res.modifiedCount };
};
