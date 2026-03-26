const { Client } = require('pg');

async function main() {
  const client = new Client({
    connectionString: 'postgresql://postgres.tsydhtphwpsuseoeivdt:Myvortex2026.@aws-1-ap-northeast-2.pooler.supabase.com:6543/postgres',
  });
  await client.connect();

  // AbuseIncident table
  await client.query(`
    CREATE TABLE IF NOT EXISTS "abuse_incidents" (
      "id" TEXT NOT NULL,
      "type" TEXT NOT NULL,
      "status" TEXT NOT NULL DEFAULT 'OPEN',
      "severity" TEXT NOT NULL DEFAULT 'MEDIUM',
      "title" TEXT NOT NULL,
      "description" TEXT,
      "relatedUserIds" TEXT NOT NULL DEFAULT '[]',
      "relatedIPs" TEXT NOT NULL DEFAULT '[]',
      "assignedToId" TEXT,
      "assignedAt" TIMESTAMP(3),
      "resolvedById" TEXT,
      "resolvedNotes" TEXT,
      "resolvedAt" TIMESTAMP(3),
      "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
      "updatedAt" TIMESTAMP(3) NOT NULL,
      CONSTRAINT "abuse_incidents_pkey" PRIMARY KEY ("id")
    );
  `);
  await client.query(`CREATE INDEX IF NOT EXISTS "abuse_incidents_status_idx" ON "abuse_incidents"("status");`);
  await client.query(`CREATE INDEX IF NOT EXISTS "abuse_incidents_type_idx" ON "abuse_incidents"("type");`);
  await client.query(`CREATE INDEX IF NOT EXISTS "abuse_incidents_severity_idx" ON "abuse_incidents"("severity");`);
  await client.query(`CREATE INDEX IF NOT EXISTS "abuse_incidents_assignedToId_idx" ON "abuse_incidents"("assignedToId");`);
  await client.query(`ALTER TABLE "abuse_incidents" ADD CONSTRAINT "abuse_incidents_assignedToId_fkey" FOREIGN KEY ("assignedToId") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;`).catch(() => {});
  await client.query(`ALTER TABLE "abuse_incidents" ADD CONSTRAINT "abuse_incidents_resolvedById_fkey" FOREIGN KEY ("resolvedById") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;`).catch(() => {});

  // IPSecurityRule table
  await client.query(`
    CREATE TABLE IF NOT EXISTS "ip_security_rules" (
      "id" TEXT NOT NULL,
      "ipAddress" TEXT NOT NULL,
      "action" TEXT NOT NULL DEFAULT 'BLOCK',
      "reason" TEXT,
      "addedById" TEXT,
      "expiresAt" TIMESTAMP(3),
      "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
      "updatedAt" TIMESTAMP(3) NOT NULL,
      CONSTRAINT "ip_security_rules_pkey" PRIMARY KEY ("id")
    );
  `);
  await client.query(`CREATE UNIQUE INDEX IF NOT EXISTS "ip_security_rules_ipAddress_key" ON "ip_security_rules"("ipAddress");`);
  await client.query(`CREATE INDEX IF NOT EXISTS "ip_security_rules_ipAddress_idx" ON "ip_security_rules"("ipAddress");`);
  await client.query(`CREATE INDEX IF NOT EXISTS "ip_security_rules_action_idx" ON "ip_security_rules"("action");`);
  await client.query(`ALTER TABLE "ip_security_rules" ADD CONSTRAINT "ip_security_rules_addedById_fkey" FOREIGN KEY ("addedById") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;`).catch(() => {});

  console.log('✅ abuse_incidents + ip_security_rules tables created');
  await client.end();
}

main().catch(console.error);
