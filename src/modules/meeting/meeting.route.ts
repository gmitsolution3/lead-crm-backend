import { Router } from "express";
import { authenticate } from "../../middlewares/auth.middleware";
import { authorize } from "../../middlewares/authorize.middleware";
import {
  createAndSendMeeting,
  getMeetingsForLead,
  isGoogleCalendarConfigured,
} from "./meeting.service";

const router = Router();
const allowTeam = [authenticate, authorize(["admin", "moderator"])];

router.get("/config", ...allowTeam, (_req, res) => {
  res.json({
    success: true,
    data: { googleConfigured: isGoogleCalendarConfigured() },
  });
});

router.get("/lead/:leadId", ...allowTeam, async (req, res, next) => {
  try {
    const data = await getMeetingsForLead(String(req.params.leadId));
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
});

router.post("/", ...allowTeam, async (req, res, next) => {
  try {
    const {
      leadId,
      email,
      scheduledAt,
      durationMinutes,
      title,
      notes,
      manualMeetLink,
    } = req.body || {};

    if (!leadId || !email?.trim() || !scheduledAt) {
      return res.status(400).json({
        success: false,
        message: "leadId, email, and scheduledAt are required",
      });
    }

    const meeting = await createAndSendMeeting({
      leadId,
      email: email.trim(),
      scheduledAt,
      durationMinutes,
      title,
      notes,
      manualMeetLink,
      createdBy: req.user
        ? { userId: req.user.id, name: req.user.name, email: req.user.email }
        : undefined,
    });

    res.status(201).json({ success: true, data: meeting });
  } catch (err) {
    next(err);
  }
});

export default router;
