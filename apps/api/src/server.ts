import dotenv from "dotenv";
import { createApp } from "./app";
import prisma from "./prisma";

// Carregar variáveis de ambiente
dotenv.config();

const PORT = process.env.PORT || 4000;
const NODE_ENV = process.env.NODE_ENV || "development";

async function bootstrap() {
  try {
    // Verificar conexão com banco
    await prisma.$connect();
    console.log("✅ Database connected");

    const app = createApp();

    const server = app.listen(PORT, () => {
      console.log(`🚀 Server running on port ${PORT}`);
      console.log(`📝 Environment: ${NODE_ENV}`);
      console.log(`🔗 Health check: http://localhost:${PORT}/health`);
    });

    // Graceful shutdown
    const shutdown = async () => {
      console.log("\n⏳ Shutting down gracefully...");
      server.close(async () => {
        await prisma.$disconnect();
        console.log("✅ Server closed");
        process.exit(0);
      });

      // Force shutdown after 10s
      setTimeout(() => {
        console.error("❌ Forced shutdown");
        process.exit(1);
      }, 10000);
    };

    process.on("SIGTERM", shutdown);
    process.on("SIGINT", shutdown);
  } catch (error) {
    console.error("❌ Failed to start server:", error);
    process.exit(1);
  }
}

bootstrap();
