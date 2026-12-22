import { Router, Request, Response } from "express";
import { authenticate } from "../../middlewares/auth.middleware";
import { authorize } from "../../middlewares/authorize.middleware";
import { catchAsync } from "../../utils/catchAsync";
import { WhatsAppTemplateModel } from "./whatsappTemplate.model";

const router = Router();

router.use(authenticate, authorize(["admin", "moderator"]));

router.get(
  "/",
  catchAsync(async (_req: Request, res: Response) => {
    const templates = await WhatsAppTemplateModel.find()
      .sort({ updatedAt: -1 })
      .lean();
    res.status(200).json({ success: true, data: templates });
  }),
);

router.post(
  "/",
  catchAsync(async (req: Request, res: Response) => {
    const name = String(req.body?.name || "").trim();
    const content = String(req.body?.content || "").trim();

    if (!name || !content) {
      return res.status(400).json({
        success: false,
        message: "Template name and content are required",
      });
    }

    const created = await WhatsAppTemplateModel.create({
      name,
      content,
      createdBy: req.user
        ? { userId: req.user.id, name: req.user.name, email: req.user.email }
        : undefined,
    });

    res.status(201).json({ success: true, data: created });
  }),
);

router.patch(
  "/:id",
  catchAsync(async (req: Request, res: Response) => {
    const name = req.body?.name !== undefined ? String(req.body.name).trim() : undefined;
    const content =
      req.body?.content !== undefined ? String(req.body.content).trim() : undefined;

    if ((name !== undefined && !name) || (content !== undefined && !content)) {
      return res.status(400).json({
        success: false,
        message: "Template name and content cannot be empty",
      });
    }

    const updates: Record<string, string> = {};
    if (name !== undefined) updates.name = name;
    if (content !== undefined) updates.content = content;

    const updated = await WhatsAppTemplateModel.findByIdAndUpdate(
      req.params.id,
      { $set: updates },
      { new: true },
    ).lean();

    if (!updated) {
      return res.status(404).json({
        success: false,
        message: "Template not found",
      });
    }

    res.status(200).json({ success: true, data: updated });
  }),
);

router.delete(
  "/:id",
  catchAsync(async (req: Request, res: Response) => {
    const deleted = await WhatsAppTemplateModel.findByIdAndDelete(
      req.params.id,
    ).lean();

    if (!deleted) {
      return res.status(404).json({
        success: false,
        message: "Template not found",
      });
    }

    res.status(200).json({ success: true, data: deleted });
  }),
);

export default router;
