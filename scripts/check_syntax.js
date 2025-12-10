const fs = require('fs');
const path = 'c:/xampp/htdocs/backend/taller-1-mediterraneo-backend/mediterraneo frontend/js/admin.js';
try {
  const code = fs.readFileSync(path, 'utf8');
  new Function(code);
  console.log('OK: syntax seems valid');
} catch (err) {
  console.error('SYNTAX ERROR:');
  console.error(err && err.stack ? err.stack : err);
  process.exit(1);
}
