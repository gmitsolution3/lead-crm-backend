import { Router } from "express";
import healthRoutes from "../modules/health/health.route";
import leadRoutes from "../modules/lead/lead.route";
import searchGroupRoutes from "../modules/searchGroup/searchGroup.route";
import settingsRoutes from "../modules/settings/settings.route";
import dashboardRoutes from "../modules/dashboard/dashboard.route";
import emailQueueRoutes from "../modules/emailQueue/emailQueue.route";
import meetingRoutes from "../modules/meeting/meeting.route";
import whatsappTemplateRoutes from "../modules/whatsappTemplate/whatsappTemplate.route";

const router = Router();

const moduleRoutes: {
  path: string;
  route: Router;
}[] = [
  {
    path: "/health",
    route: healthRoutes,
  },
  {
    path: "/leads",
    route: leadRoutes,
  },
  {
    path: "/search-groups",
    route: searchGroupRoutes,
  },
  {
    path: "/settings",
    route: settingsRoutes,
  },
  {
    path: "/dashboard",
    route: dashboardRoutes,
  },
  {
    path: "/email-queue",
    route: emailQueueRoutes,
  },
  {
    path: "/meetings",
    route: meetingRoutes,
  },
  {
    path: "/whatsapp-templates",
    route: whatsappTemplateRoutes,
  },
];

moduleRoutes.forEach((route) => {
  router.use(route.path, route.route);
});

export default router;
