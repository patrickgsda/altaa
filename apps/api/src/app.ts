import express, { Application } from "express";
import cookieParser from "cookie-parser";
import cors from "cors";
import swaggerUi from "swagger-ui-express";
import "express-async-errors";
import routes from "./routes";
import { errorHandler } from "./middleware/errorHandler";
import { swaggerSpec } from "./swagger";

export function createApp(): Application {
  const app = express();

  // Middlewares globais
  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));
  app.use(cookieParser());

  // CORS
  app.use(
    cors({
      origin: process.env.FRONTEND_URL || "http://localhost:3000",
      credentials: true,
    })
  );

  // Swagger Documentation
  app.use(
    "/api-docs",
    swaggerUi.serve,
    swaggerUi.setup(swaggerSpec, {
      customSiteTitle: "Altaa.ai API Documentation",
      customCss: ".swagger-ui .topbar { display: none }",
    })
  );

  // Swagger JSON
  app.get("/api-docs.json", (req, res) => {
    res.setHeader("Content-Type", "application/json");
    res.send(swaggerSpec);
  });

  // Health check
  app.get("/health", (req, res) => {
    res.json({ status: "ok", timestamp: new Date().toISOString() });
  });

  // API Routes
  app.use("/", routes);

  // Error handler (deve ser o último)
  app.use(errorHandler);

  return app;
}
