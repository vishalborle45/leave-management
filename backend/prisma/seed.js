import { PrismaClient } from "@prisma/client";
import bcrypt from "bcrypt";

const prisma = new PrismaClient();

async function main() {
  // Check if admin already exists
  const adminEmail = "admin@example.com";
  const existingAdmin = await prisma.user.findUnique({
    where: { email: adminEmail }
  });

  if (!existingAdmin) {
    const hashedPassword = await bcrypt.hash("admin123", 10); // default password
    await prisma.user.create({
      data: {
        name: "Default Admin",
        email: adminEmail,
        password: hashedPassword,
        role: "ADMIN" // must match your Prisma enum
      }
    });
    console.log("✅ Default admin created:", adminEmail);
  } else {
    console.log("ℹ️ Admin already exists, skipping.");
  }
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
