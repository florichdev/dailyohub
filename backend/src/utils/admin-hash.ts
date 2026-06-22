/**
 * Утилита для генерации хеша пароля админа
 * Запустите: npx tsx src/utils/admin-hash.ts <password>
 */

import bcrypt from 'bcryptjs';

const SALT_ROUNDS = 10;

async function generateAdminPasswordHash(password: string): Promise<string> {
  const hash = await bcrypt.hash(password, SALT_ROUNDS);
  return hash;
}

async function verifyAdminPassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

// CLI usage
const args = process.argv.slice(2);
if (args.length > 0) {
  const password = args[0];
  
  if (!password) {
    console.error('[ADMIN-HASH] Usage: npx tsx src/utils/admin-hash.ts <password>');
    process.exit(1);
  }
  
  generateAdminPasswordHash(password)
    .then(hash => {
      console.log('\n[ADMIN-HASH] Password hash generated successfully!');
      console.log('\n[ADMIN-HASH] Add this line to backend/.env:');
      console.log(`\nADMIN_PASSWORD_HASH=${hash}\n`);
    })
    .catch(error => {
      console.error('[ADMIN-HASH] Error generating hash:', error);
      process.exit(1);
    });
}

export { generateAdminPasswordHash, verifyAdminPassword };
