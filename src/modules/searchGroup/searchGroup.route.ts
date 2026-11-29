import { Router } from "express";
import {
  authenticate,
  authenticateOrExtension,
} from "../../middlewares/auth.middleware";
import { authorize } from "../../middlewares/authorize.middleware";
import { searchGroupController } from "./searchGroup.controller";
import { validateRequest } from "../../middlewares/validateRequest";
import { deleteGroupValidationSchema } from "../lead/lead.validation";

const router = Router();

// GET /search-groups (supports query params: search, page, limit, sortBy)
router.get(
  "/",
  authenticateOrExtension,
  authorize(["admin", "moderator"]),
  searchGroupController.getSearchGroups,
);

// GET /search-groups/:groupId
router.get(
  "/:groupId",
  authenticateOrExtension,
  authorize(["admin", "moderator"]),
  searchGroupController.getSearchGroupById,
);

// DELETE /search-groups/:groupId
router.delete(
  "/:groupId",
  authenticate,
  authorize("admin"),
  validateRequest(deleteGroupValidationSchema),
  searchGroupController.deleteSearchGroup,
);

export default router;
