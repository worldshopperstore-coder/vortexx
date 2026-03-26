const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  await prisma.$executeRawUnsafe(`
    CREATE TABLE IF NOT EXISTS "verification_requests" (
      "id" TEXT NOT NULL,
      "userId" TEXT NOT NULL,
      "serverId" TEXT,
      "type" TEXT NOT NULL,
      "status" TEXT NOT NULL DEFAULT 'PENDING',
      "reason" TEXT NOT NULL,
      "evidence" TEXT,
      "reviewedById" TEXT,
      "reviewNotes" TEXT,
      "reviewedAt" TIMESTAMP(3),
      "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
      "updatedAt" TIMESTAMP(3) NOT NULL,

      CONSTRAINT "verification_requests_pkey" PRIMARY KEY ("id"),
      CONSTRAINT "verification_requests_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE,
      CONSTRAINT "verification_requests_reviewedById_fkey" FOREIGN KEY ("reviewedById") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE,
      CONSTRAINT "verification_requests_serverId_fkey" FOREIGN KEY ("serverId") REFERENCES "servers"("id") ON DELETE CASCADE ON UPDATE CASCADE
    );
  `);

  // Create indexes
  await prisma.$executeRawUnsafe(`CREATE INDEX IF NOT EXISTS "verification_requests_userId_idx" ON "verification_requests"("userId");`);
  await prisma.$executeRawUnsafe(`CREATE INDEX IF NOT EXISTS "verification_requests_serverId_idx" ON "verification_requests"("serverId");`);
  await prisma.$executeRawUnsafe(`CREATE INDEX IF NOT EXISTS "verification_requests_status_idx" ON "verification_requests"("status");`);
  await prisma.$executeRawUnsafe(`CREATE INDEX IF NOT EXISTS "verification_requests_type_idx" ON "verification_requests"("type");`);

  console.log('verification_requests table created successfully!');
}

main()
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(() => prisma.$disconnect());
