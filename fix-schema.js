const fs = require('fs');
const path = require('path');

const schemaPath = path.join(__dirname, 'apps', 'api', 'prisma', 'schema.prisma');
let content = fs.readFileSync(schemaPath, 'utf8');

// Fix quoted boolean defaults
content = content.replace(/@default\("false"\)/g, '@default(false)');
content = content.replace(/@default\("true"\)/g, '@default(true)');

// Fix unquoted string enum defaults
content = content.replace(/@default\(ONLINE\)/g, '@default("ONLINE")');
content = content.replace(/@default\(PENDING\)/g, '@default("PENDING")');
content = content.replace(/@default\(DIRECT\)/g, '@default("DIRECT")');
content = content.replace(/@default\(INCOMPLETE\)/g, '@default("INCOMPLETE")');
content = content.replace(/@default\(GROUP\)/g, '@default("GROUP")');
content = content.replace(/@default\(DEFAULT\)/g, '@default("DEFAULT")');
content = content.replace(/@default\(TEXT\)/g, '@default("TEXT")');
content = content.replace(/@default\(NONE\)/g, '@default("NONE")');

// Fix corrupted premiumTier field name
content = content.replace(
  /^(\s*)String(\s+)String(\s+@default\("NONE"\))/m,
  '$1premiumTier$2String$3'
);

fs.writeFileSync(schemaPath, content, 'utf8');
console.log('Schema fixed successfully!');

// Verify the fixes
const lines = content.split('\n');
const problems = [];
lines.forEach((line, i) => {
  if (/@default\("[A-Z]/.test(line) && /Boolean/.test(line)) {
    problems.push(`Line ${i+1}: ${line.trim()}`);
  }
  if (/@default\([A-Z]/.test(line)) {
    problems.push(`Line ${i+1} (unquoted enum?): ${line.trim()}`);
  }
});

if (problems.length === 0) {
  console.log('Verification: No obvious issues found.');
} else {
  console.log('Remaining issues:');
  problems.forEach(p => console.log(' ', p));
}
