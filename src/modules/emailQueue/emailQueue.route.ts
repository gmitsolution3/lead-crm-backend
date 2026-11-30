import { Router } from "express";
import { authenticate } from "../../middlewares/auth.middleware";
import {
  enqueueEmails,
  getBatchStatus,
  processPendingQueue,
  retryFailedBatch,
} from "./emailQueue.service";

const router = Router();
const allowTeam = [authenticate];

router.post("/enqueue", ...allowTeam, async (req, res, next) => {
  try {
    const { groupId, leadIds, limit, statusFilter, subject, body } = req.body || {};
    if ((!groupId && !leadIds?.length) || !subject?.trim() || !body?.trim()) {
      return res.status(400).json({
        success: false,
        message: "groupId (or leadIds), subject, and body are required",
      });
    }
    const result = await enqueueEmails({
      groupId,
      leadIds,
      limit: limit ? Number(limit) : undefined,
      statusFilter,
      subject: subject.trim(),
      body: body.trim(),
      createdBy: req.user?.id,
    });
    res.status(202).json({ success: true, data: result });
  } catch (err) {
    next(err);
  }
});

router.get("/status/:batchId", ...allowTeam, async (req, res, next) => {
  try {
    const data = await getBatchStatus(String(req.params.batchId));
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
});

router.post("/retry/:batchId", ...allowTeam, async (req, res, next) => {
  try {
    const data = await retryFailedBatch(String(req.params.batchId));
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
});

router.post("/process", ...allowTeam, async (req, res, next) => {
  try {
    const data = await processPendingQueue(req.body?.batchId);
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
});

export default router;
