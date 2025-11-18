import swaggerJsdoc from "swagger-jsdoc";

const options: swaggerJsdoc.Options = {
  definition: {
    openapi: "3.0.0",
    info: {
      title: "Altaa.ai Multi-tenant API",
      version: "1.0.0",
      description:
        "Enterprise multi-tenant management platform API with authentication, company management, and role-based access control",
      contact: {
        name: "Altaa Digital",
        email: "rh@altaa.com.br",
      },
    },
    servers: [
      {
        url: process.env.API_URL || "http://localhost:4000",
        description: "Development server",
      },
    ],
    components: {
      securitySchemes: {
        cookieAuth: {
          type: "apiKey",
          in: "cookie",
          name: "altaa_session",
          description: "JWT token stored in httpOnly cookie",
        },
      },
      schemas: {
        User: {
          type: "object",
          properties: {
            id: { type: "string", format: "uuid" },
            email: { type: "string", format: "email" },
            name: { type: "string", nullable: true },
            activeCompanyId: { type: "string", format: "uuid", nullable: true },
          },
        },
        Company: {
          type: "object",
          properties: {
            id: { type: "string", format: "uuid" },
            name: { type: "string" },
            logoUrl: { type: "string", format: "uri", nullable: true },
            role: {
              type: "string",
              enum: ["OWNER", "ADMIN", "MEMBER"],
              nullable: true,
            },
          },
        },
        Member: {
          type: "object",
          properties: {
            id: { type: "string", format: "uuid" },
            role: { type: "string", enum: ["OWNER", "ADMIN", "MEMBER"] },
            joinedAt: { type: "string", format: "date-time" },
            user: {
              type: "object",
              properties: {
                id: { type: "string", format: "uuid" },
                email: { type: "string", format: "email" },
                name: { type: "string", nullable: true },
              },
            },
          },
        },
        Invite: {
          type: "object",
          properties: {
            id: { type: "string", format: "uuid" },
            token: { type: "string" },
            email: { type: "string", format: "email" },
            expiresAt: { type: "string", format: "date-time" },
            acceptedAt: { type: "string", format: "date-time", nullable: true },
          },
        },
        ApiResponse: {
          type: "object",
          properties: {
            success: { type: "boolean" },
            data: { type: "object" },
            message: { type: "string" },
            errors: { type: "array", items: { type: "object" } },
          },
        },
        PaginatedResponse: {
          type: "object",
          properties: {
            success: { type: "boolean" },
            data: { type: "array", items: { type: "object" } },
            pagination: {
              type: "object",
              properties: {
                page: { type: "number" },
                limit: { type: "number" },
                total: { type: "number" },
                totalPages: { type: "number" },
              },
            },
          },
        },
        Error: {
          type: "object",
          properties: {
            success: { type: "boolean", example: false },
            message: { type: "string" },
          },
        },
      },
    },
    tags: [
      {
        name: "Auth",
        description: "Authentication and user management endpoints",
      },
      {
        name: "Company",
        description: "Company and team management endpoints",
      },
    ],
  },
  apis: ["./src/routes/*.ts", "./src/controllers/*.ts"],
};

export const swaggerSpec = swaggerJsdoc(options);
