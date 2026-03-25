const { PrismaClient } = require('@prisma/client');
const p = new PrismaClient();

async function main() {
  const user = await p.user.update({
    where: { email: 'admin@vortex.app' },
    data: { isVerified: true, role: 'ADMIN' },
  });
  console.log('Updated:', user.email, 'role:', user.role, 'verified:', user.isVerified);
  await p.$disconnect();
}

main().catch((e) => { console.error(e); p.$disconnect(); });
