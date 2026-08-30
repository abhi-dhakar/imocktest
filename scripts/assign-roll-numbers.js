import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  console.log("🔍 Checking for users without roll numbers...");

  // Find all users without rollNo ordered by createdAt asc
  const users = await prisma.user.findMany({
    where: {
      rollNo: null,
    },
    orderBy: {
      createdAt: "asc",
    },
    select: {
      id: true,
      name: true,
      email: true,
      createdAt: true,
    },
  });

  if (users.length === 0) {
    console.log("✅ All users already have a roll number assigned!");
    return;
  }

  console.log(`Found ${users.length} user(s) needing roll numbers.`);

  for (const user of users) {
    const regDate = user.createdAt ? new Date(user.createdAt) : new Date();
    const yearDigits = regDate.getFullYear().toString().slice(-2);
    const prefix = `IMT${yearDigits}-`;

    const latestUser = await prisma.user.findFirst({
      where: {
        rollNo: {
          startsWith: prefix,
        },
      },
      orderBy: {
        rollNo: "desc",
      },
      select: {
        rollNo: true,
      },
    });

    let nextSequence = 1;
    if (latestUser?.rollNo) {
      const parts = latestUser.rollNo.split("-");
      if (parts.length === 2) {
        const parsedSeq = parseInt(parts[1], 10);
        if (!isNaN(parsedSeq) && parsedSeq >= 1) {
          nextSequence = parsedSeq + 1;
        }
      }
    }

    const rollNo = `${prefix}${String(nextSequence).padStart(7, "0")}`;

    await prisma.user.update({
      where: { id: user.id },
      data: { rollNo },
    });

    console.log(` Assigned ${rollNo} -> ${user.name} (${user.email})`);
  }

  console.log("✨ All roll numbers assigned successfully!");
}

main()
  .catch((e) => {
    console.error("❌ Error assigning roll numbers:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
