import { Router } from "express";
import { authenticate } from "../../middlewares/auth.middleware";
import { authorize } from "../../middlewares/authorize.middleware";
import { dashboardController } from "./dashboard.controller";

const router = Router();

router.get(
  "/admin",
  authenticate,
  authorize("admin"),
  dashboardController.getAdminDashboard,
);
router.get(
  "/admin/moderator/:userId",
  authenticate,
  authorize("admin"),
  dashboardController.getAdminModeratorPerformance,
);
router.get(
  "/moderator",
  authenticate,
  authorize(["admin", "moderator"]),
  dashboardController.getModeratorDashboard,
);

export default router;
