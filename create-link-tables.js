const { Client } = require('pg');

async function main() {
  const client = new Client({
    connectionString: 'postgresql://postgres.tsydhtphwpsuseoeivdt:Myvortex2026.@aws-1-ap-northeast-2.pooler.supabase.com:6543/postgres',
  });
  await client.connect();

  // LinkDomainRule table
  await client.query(`
    CREATE TABLE IF NOT EXISTS "link_domain_rules" (
      "id" TEXT NOT NULL,
      "domain" TEXT NOT NULL,
      "action" TEXT NOT NULL DEFAULT 'BLOCK',
      "reason" TEXT,
      "addedById" TEXT,
      "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
      "updatedAt" TIMESTAMP(3) NOT NULL,
      CONSTRAINT "link_domain_rules_pkey" PRIMARY KEY ("id")
    );
  `);
  await client.query(`CREATE UNIQUE INDEX IF NOT EXISTS "link_domain_rules_domain_key" ON "link_domain_rules"("domain");`);
  await client.query(`CREATE INDEX IF NOT EXISTS "link_domain_rules_domain_idx" ON "link_domain_rules"("domain");`);
  await client.query(`CREATE INDEX IF NOT EXISTS "link_domain_rules_action_idx" ON "link_domain_rules"("action");`);
  await client.query(`
    ALTER TABLE "link_domain_rules"
    ADD CONSTRAINT "link_domain_rules_addedById_fkey"
    FOREIGN KEY ("addedById") REFERENCES "users"("id")
    ON DELETE SET NULL ON UPDATE CASCADE;
  `).catch(() => {});

  // LinkReport table
  await client.query(`
    CREATE TABLE IF NOT EXISTS "link_reports" (
      "id" TEXT NOT NULL,
      "reporterId" TEXT NOT NULL,
      "targetUserId" TEXT NOT NULL,
      "platform" TEXT NOT NULL,
      "url" TEXT NOT NULL,
      "reason" TEXT NOT NULL,
      "status" TEXT NOT NULL DEFAULT 'PENDING',
      "reviewedById" TEXT,
      "reviewNotes" TEXT,
      "reviewedAt" TIMESTAMP(3),
      "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
      "updatedAt" TIMESTAMP(3) NOT NULL,
      CONSTRAINT "link_reports_pkey" PRIMARY KEY ("id")
    );
  `);
  await client.query(`CREATE INDEX IF NOT EXISTS "link_reports_status_idx" ON "link_reports"("status");`);
  await client.query(`CREATE INDEX IF NOT EXISTS "link_reports_targetUserId_idx" ON "link_reports"("targetUserId");`);
  await client.query(`
    ALTER TABLE "link_reports"
    ADD CONSTRAINT "link_reports_reporterId_fkey"
    FOREIGN KEY ("reporterId") REFERENCES "users"("id")
    ON DELETE RESTRICT ON UPDATE CASCADE;
  `).catch(() => {});
  await client.query(`
    ALTER TABLE "link_reports"
    ADD CONSTRAINT "link_reports_targetUserId_fkey"
    FOREIGN KEY ("targetUserId") REFERENCES "users"("id")
    ON DELETE RESTRICT ON UPDATE CASCADE;
  `).catch(() => {});
  await client.query(`
    ALTER TABLE "link_reports"
    ADD CONSTRAINT "link_reports_reviewedById_fkey"
    FOREIGN KEY ("reviewedById") REFERENCES "users"("id")
    ON DELETE SET NULL ON UPDATE CASCADE;
  `).catch(() => {});

  console.log('✅ link_domain_rules + link_reports tables created');
  await client.end();
}

main().catch(console.error);
