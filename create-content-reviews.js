const { Client } = require('pg');

async function main() {
  const client = new Client({
    connectionString: 'postgresql://postgres.tsydhtphwpsuseoeivdt:Myvortex2026.@aws-1-ap-northeast-2.pooler.supabase.com:6543/postgres',
  });
  await client.connect();

  await client.query(`
    CREATE TABLE IF NOT EXISTS "content_reviews" (
      "id" TEXT NOT NULL,
      "type" TEXT NOT NULL,
      "targetUserId" TEXT,
      "targetServerId" TEXT,
      "contentUrl" TEXT,
      "contentText" TEXT,
      "reportId" TEXT,
      "status" TEXT NOT NULL DEFAULT 'PENDING',
      "priority" TEXT NOT NULL DEFAULT 'NORMAL',
      "assignedToId" TEXT,
      "assignedAt" TIMESTAMP(3),
      "reviewedById" TEXT,
      "reviewNotes" TEXT,
      "reviewedAt" TIMESTAMP(3),
      "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
      "updatedAt" TIMESTAMP(3) NOT NULL,
      CONSTRAINT "content_reviews_pkey" PRIMARY KEY ("id")
    );
  `);

  await client.query(`CREATE INDEX IF NOT EXISTS "content_reviews_status_idx" ON "content_reviews"("status");`);
  await client.query(`CREATE INDEX IF NOT EXISTS "content_reviews_type_idx" ON "content_reviews"("type");`);
  await client.query(`CREATE INDEX IF NOT EXISTS "content_reviews_priority_idx" ON "content_reviews"("priority");`);
  await client.query(`CREATE INDEX IF NOT EXISTS "content_reviews_targetUserId_idx" ON "content_reviews"("targetUserId");`);
  await client.query(`CREATE INDEX IF NOT EXISTS "content_reviews_targetServerId_idx" ON "content_reviews"("targetServerId");`);
  await client.query(`CREATE INDEX IF NOT EXISTS "content_reviews_assignedToId_idx" ON "content_reviews"("assignedToId");`);

  // Foreign keys
  const fks = [
    [`content_reviews_targetUserId_fkey`, `"targetUserId"`, `"users"("id")`, `SET NULL`],
    [`content_reviews_targetServerId_fkey`, `"targetServerId"`, `"servers"("id")`, `CASCADE`],
    [`content_reviews_assignedToId_fkey`, `"assignedToId"`, `"users"("id")`, `SET NULL`],
    [`content_reviews_reviewedById_fkey`, `"reviewedById"`, `"users"("id")`, `SET NULL`],
  ];
  for (const [name, col, ref, onDel] of fks) {
    await client.query(`ALTER TABLE "content_reviews" ADD CONSTRAINT "${name}" FOREIGN KEY (${col}) REFERENCES ${ref} ON DELETE ${onDel} ON UPDATE CASCADE;`).catch(() => {});
  }

  console.log('✅ content_reviews table created');
  await client.end();
}

main().catch(console.error);
