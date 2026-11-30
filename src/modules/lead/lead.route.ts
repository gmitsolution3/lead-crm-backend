import { Router } from "express";
import {
  authenticate,
  authenticateOrExtension,
} from "../../middlewares/auth.middleware";
import { authorize } from "../../middlewares/authorize.middleware";
import { validateRequest } from "../../middlewares/validateRequest";
import { leadController } from "./lead.controller";
import {
  addLeadNoteValidationSchema,
  deleteGroupValidationSchema,
  deleteLeadValidationSchema,
  importLeadsValidationSchema,
  knownLeadsQueryValidationSchema,
  saveLeadValidationSchema,
  updateLeadNoteValidationSchema,
  updateLeadValidationSchema,
} from "./lead.validation";

const router = Router();

// Get all leads (paginated with search & filters)
router.get(
  "/all",
  authenticate,
  authorize(["admin", "moderator"]),
  leadController.getLeads,
);
router.get(
  "/paginated",
  authenticate,
  authorize(["admin", "moderator"]),
  leadController.getLeads,
);
router.get(
  "/",
  authenticate,
  authorize(["admin", "moderator"]),
  leadController.getLeads,
);

// Save / merge an individual lead
router.post(
  "/save",
  authenticateOrExtension,
  authorize(["admin", "moderator"]),
  validateRequest(saveLeadValidationSchema),
  leadController.saveLead,
);

// Compatibility route: POST / also saves lead
router.post(
  "/",
  authenticateOrExtension,
  authorize(["admin", "moderator"]),
  validateRequest(saveLeadValidationSchema),
  leadController.saveLead,
);

// Update lead management details (status, priority, follow-up, dealValue, etc.)
router.patch(
  "/:leadId",
  authenticate,
  authorize(["admin", "moderator"]),
  validateRequest(updateLeadValidationSchema),
  leadController.updateLead,
);

// Delete lead directly by leadId
router.delete(
  "/:leadId",
  authenticate,
  authorize(["admin", "moderator"]),
  leadController.deleteLead,
);

// Add note to lead timeline
router.post(
  "/:leadId/notes",
  authenticate,
  authorize(["admin", "moderator"]),
  validateRequest(addLeadNoteValidationSchema),
  leadController.addLeadNote,
);

// Update note in lead timeline
router.patch(
  "/:leadId/notes/:noteId",
  authenticate,
  authorize(["admin", "moderator"]),
  validateRequest(updateLeadNoteValidationSchema),
  leadController.updateLeadNote,
);

// Import multiple leads (e.g. CSV import)
router.post(
  "/import",
  authenticateOrExtension,
  authorize(["admin", "moderator"]),
  validateRequest(importLeadsValidationSchema),
  leadController.importLeads,
);

// Get known leads metadata for query deduplication
router.get(
  "/known",
  authenticateOrExtension,
  authorize(["admin", "moderator"]),
  validateRequest(knownLeadsQueryValidationSchema),
  leadController.getKnownLeadsForQuery,
);

// Clear all leads and groups (Admin only)
router.delete(
  "/clear",
  authenticate,
  authorize("admin"),
  leadController.clearAll,
);

// Delete specific lead from a group
router.delete(
  "/group/:groupId/lead/:leadId",
  authenticate,
  authorize(["admin", "moderator"]),
  validateRequest(deleteLeadValidationSchema),
  leadController.deleteLead,
);

// Delete entire search group (Admin only)
router.delete(
  "/group/:groupId",
  authenticate,
  authorize("admin"),
  validateRequest(deleteGroupValidationSchema),
  leadController.deleteSearchGroup,
);

export default router;
