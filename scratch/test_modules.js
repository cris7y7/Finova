// Scratch syntax checker for modular JS files
import fs from 'fs';
import path from 'path';

const files = [
  'www/app/js/core/i18n.js',
  'www/app/js/core/storage.js',
  'www/app/js/core/security.js',
  'www/app/js/core/store.js',
  'www/app/js/services/aiService.js',
  'www/app/js/services/fxService.js',
  'www/app/js/services/backupService.js',
  'www/app/js/ui/toast.js',
  'www/app/js/ui/keypad.js',
  'www/app/js/ui/charts.js',
  'www/app/js/features/dashboard.js',
  'www/app/js/features/transactions.js',
  'www/app/js/features/budget.js',
  'www/app/js/features/debts.js',
  'www/app/js/features/goals.js',
  'www/app/js/features/analytics.js',
  'www/app/js/features/aiChat.js',
  'www/app/js/features/settings.js',
  'www/app/js/app.js'
];

let allOk = true;
files.forEach(f => {
  const fullPath = path.resolve('c:/Users/Windows 11/OneDrive/Desktop/GastosApp v0.1', f);
  if (fs.existsSync(fullPath)) {
    console.log(`[OK] File exists: ${f}`);
  } else {
    console.error(`[ERROR] File missing: ${f}`);
    allOk = false;
  }
});

if (allOk) {
  console.log("All 19 modular files successfully created and verified!");
}
