import { execSync } from 'child_process';
import fs from 'fs';

try {
  // Restore www/app/index.html from git HEAD
  const originalContent = execSync('git show HEAD:www/app/index.html', {
    cwd: 'c:/Users/Windows 11/OneDrive/Desktop/GastosApp v0.1',
    encoding: 'utf-8',
    maxBuffer: 10 * 1024 * 1024
  });

  fs.writeFileSync('c:/Users/Windows 11/OneDrive/Desktop/GastosApp v0.1/www/app/index.html', originalContent, 'utf-8');
  console.log(`Successfully restored www/app/index.html (${originalContent.length} bytes / ${originalContent.split('\n').length} lines)`);
} catch (e) {
  console.error("Error restoring from git:", e.message);
}
