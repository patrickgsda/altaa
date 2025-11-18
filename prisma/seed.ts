import { PrismaClient } from "@prisma/client";
import bcrypt from "bcrypt";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Starting seed...");

  // Limpar dados existentes (cuidado em produção!)
  if (process.env.NODE_ENV === "development") {
    console.log("🧹 Cleaning database...");
    await prisma.invite.deleteMany();
    await prisma.membership.deleteMany();
    await prisma.company.deleteMany();
    await prisma.user.deleteMany();
  }

  // Criar usuários
  const passwordHash = await bcrypt.hash("password123", 10);

  const user1 = await prisma.user.create({
    data: {
      email: "owner@altaa.ai",
      passwordHash,
      name: "Owner User",
    },
  });

  const user2 = await prisma.user.create({
    data: {
      email: "admin@altaa.ai",
      passwordHash,
      name: "Admin User",
    },
  });

  const user3 = await prisma.user.create({
    data: {
      email: "member@altaa.ai",
      passwordHash,
      name: "Member User",
    },
  });

  console.log("✅ Users created");

  // Criar empresas
  const company1 = await prisma.company.create({
    data: {
      name: "Altaa Digital",
      logoUrl: "https://altaa.ai/logo.png",
    },
  });

  const company2 = await prisma.company.create({
    data: {
      name: "Tech Startup Inc",
    },
  });

  console.log("✅ Companies created");

  // Criar memberships
  await prisma.membership.create({
    data: {
      userId: user1.id,
      companyId: company1.id,
      role: "OWNER",
    },
  });

  await prisma.membership.create({
    data: {
      userId: user2.id,
      companyId: company1.id,
      role: "ADMIN",
    },
  });

  await prisma.membership.create({
    data: {
      userId: user3.id,
      companyId: company1.id,
      role: "MEMBER",
    },
  });

  await prisma.membership.create({
    data: {
      userId: user1.id,
      companyId: company2.id,
      role: "OWNER",
    },
  });

  console.log("✅ Memberships created");

  // Atualizar activeCompanyId
  await prisma.user.update({
    where: { id: user1.id },
    data: { activeCompanyId: company1.id },
  });

  await prisma.user.update({
    where: { id: user2.id },
    data: { activeCompanyId: company1.id },
  });

  await prisma.user.update({
    where: { id: user3.id },
    data: { activeCompanyId: company1.id },
  });

  console.log("✅ Active companies set");

  // Criar convite de exemplo
  const expiresAt = new Date();
  expiresAt.setDate(expiresAt.getDate() + 7);

  await prisma.invite.create({
    data: {
      token: "example-invite-token-12345",
      email: "invited@example.com",
      companyId: company1.id,
      invitedById: user1.id,
      expiresAt,
    },
  });

  console.log("✅ Invite created");

  console.log("\n📊 Seed Summary:");
  console.log("- 3 users created");
  console.log("- 2 companies created");
  console.log("- 4 memberships created");
  console.log("- 1 invite created");
  console.log("\n🔐 Login credentials:");
  console.log("  owner@altaa.ai / password123 (OWNER)");
  console.log("  admin@altaa.ai / password123 (ADMIN)");
  console.log("  member@altaa.ai / password123 (MEMBER)");

  console.log("✅ Seed completed successfully!");
}

main()
  .catch((e) => {
    console.error("❌ Seed failed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
