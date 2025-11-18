import { PrismaClient, Role } from "@prisma/client";
import bcrypt from "bcrypt";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Seeding database...");

  // Hash password
  const passwordHash = await bcrypt.hash("password123", 10);

  // Create users
  const owner = await prisma.user.upsert({
    where: { email: "owner@altaa.ai" },
    update: {},
    create: {
      email: "owner@altaa.ai",
      passwordHash,
      name: "Owner User",
    },
  });

  const admin = await prisma.user.upsert({
    where: { email: "admin@altaa.ai" },
    update: {},
    create: {
      email: "admin@altaa.ai",
      passwordHash,
      name: "Admin User",
    },
  });

  const member = await prisma.user.upsert({
    where: { email: "member@altaa.ai" },
    update: {},
    create: {
      email: "member@altaa.ai",
      passwordHash,
      name: "Member User",
    },
  });

  // Create companies
  const company1 = await prisma.company.upsert({
    where: { id: "company1" },
    update: {},
    create: {
      id: "company1",
      name: "Altaa Digital",
      logoUrl: "https://via.placeholder.com/150",
    },
  });

  const company2 = await prisma.company.upsert({
    where: { id: "company2" },
    update: {},
    create: {
      id: "company2",
      name: "Tech Startup",
      logoUrl: "https://via.placeholder.com/150",
    },
  });

  // Create memberships
  await prisma.membership.upsert({
    where: {
      userId_companyId: {
        userId: owner.id,
        companyId: company1.id,
      },
    },
    update: {},
    create: {
      userId: owner.id,
      companyId: company1.id,
      role: Role.OWNER,
    },
  });

  await prisma.membership.upsert({
    where: {
      userId_companyId: {
        userId: admin.id,
        companyId: company1.id,
      },
    },
    update: {},
    create: {
      userId: admin.id,
      companyId: company1.id,
      role: Role.ADMIN,
    },
  });

  await prisma.membership.upsert({
    where: {
      userId_companyId: {
        userId: member.id,
        companyId: company1.id,
      },
    },
    update: {},
    create: {
      userId: member.id,
      companyId: company1.id,
      role: Role.MEMBER,
    },
  });

  await prisma.membership.upsert({
    where: {
      userId_companyId: {
        userId: owner.id,
        companyId: company2.id,
      },
    },
    update: {},
    create: {
      userId: owner.id,
      companyId: company2.id,
      role: Role.OWNER,
    },
  });

  // Create an invite
  const expiresAt = new Date();
  expiresAt.setDate(expiresAt.getDate() + 7);

  await prisma.invite.upsert({
    where: { token: "sample-invite-token-123" },
    update: {},
    create: {
      token: "sample-invite-token-123",
      email: "newuser@example.com",
      companyId: company1.id,
      invitedById: owner.id,
      expiresAt,
    },
  });

  console.log("✅ Database seeded successfully!");
  console.log("\n📧 Test credentials:");
  console.log("  owner@altaa.ai / password123 (OWNER)");
  console.log("  admin@altaa.ai / password123 (ADMIN)");
  console.log("  member@altaa.ai / password123 (MEMBER)");
}

main()
  .catch((e) => {
    console.error("❌ Seed error:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
