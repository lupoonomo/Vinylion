const fs = require('fs');

fs.rmSync('public', { recursive: true, force: true });
fs.mkdirSync('public', { recursive: true });
fs.cpSync('index.html', 'public/index.html');

for (const dir of ['assets', 'css', 'js']) {
  if (fs.existsSync(dir)) {
    fs.cpSync(dir, `public/${dir}`, { recursive: true });
  }
}
