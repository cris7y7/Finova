const fs = require('fs');
const path = require('path');

const srcDir = path.join(__dirname, '..', 'www', 'app');
const destDir = path.join(__dirname, '..', 'android', 'app', 'src', 'main', 'assets', 'public');

function copyRecursive(src, dest) {
  if (!fs.existsSync(dest)) {
    fs.mkdirSync(dest, { recursive: true });
  }
  const entries = fs.readdirSync(src, { withFileTypes: true });
  for (let entry of entries) {
    const srcPath = path.join(src, entry.name);
    const destPath = path.join(dest, entry.name);
    if (entry.isDirectory()) {
      copyRecursive(srcPath, destPath);
    } else {
      fs.copyFileSync(srcPath, destPath);
    }
  }
}

copyRecursive(srcDir, destDir);
console.log('✅ Synchronized all web assets from www/app to android assets public for NOVYRA v3.1!');
