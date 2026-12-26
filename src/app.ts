/// <reference path="./types/express.d.ts" />

import cors from "cors";
import express from "express";
import errorHandler from "./middlewares/error.middleware";
import router from "./routes";

const app = express();

const allowedOrigins = [
  "http://localhost:3000",
  "http://localhost:5173",
  "https://enviroshield.vercel.app",
  "https://gm-lead-crm.netlify.app",
  "https://gm-lead-crm.vercel.app"
];

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin) return callback(null, true);

      if (
        allowedOrigins.includes(origin) ||
        origin.endsWith(".netlify.app") ||
        origin.startsWith("chrome-extension://")
      ) {
        return callback(null, true);
      }

      callback(new Error("Not allowed by CORS"));
    },
    credentials: true,
  }),
);

app.use(express.json({ limit: "10mb" }));

app.use("/api/v1", router);

app.use(errorHandler);

export default app;
