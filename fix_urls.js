const fs = require('fs');
const path = require('path');

function fixInDir(dir) {
  const files = fs.readdirSync(dir);
  files.forEach(file => {
    const filePath = path.join(dir, file);
    if (fs.statSync(filePath).isDirectory()) {
      fixInDir(filePath);
    } else if (filePath.endsWith('.tsx') || filePath.endsWith('.ts')) {
      let content = fs.readFileSync(filePath, 'utf8');
      let modified = false;
      const lines = content.split('\n');
      for (let i=0; i<lines.length; i++) {
        if (lines[i].includes('${process.env.NEXT_PUBLIC_API_URL}')) {
          if (lines[i].includes("'${process.env.NEXT_PUBLIC_API_URL}")) {
            lines[i] = lines[i].replace(/'\$\{process\.env\.NEXT_PUBLIC_API_URL\}/g, '`${process.env.NEXT_PUBLIC_API_URL}');
            lines[i] = lines[i].replace(/',/g, '`,');
            lines[i] = lines[i].replace(/'\)/g, '`)');
            lines[i] = lines[i].replace(/' \}/g, '` }');
            modified = true;
          }
          if (lines[i].includes('\"${process.env.NEXT_PUBLIC_API_URL}')) {
            lines[i] = lines[i].replace(/\"\$\{process\.env\.NEXT_PUBLIC_API_URL\}/g, '`${process.env.NEXT_PUBLIC_API_URL}');
            lines[i] = lines[i].replace(/\",/g, '`,');
            lines[i] = lines[i].replace(/\"\)/g, '`)');
            modified = true;
          }
        }
      }
      if (modified) {
        fs.writeFileSync(filePath, lines.join('\n'));
        console.log('Fixed quotes in', filePath);
      }
    }
  });
}

fixInDir('./src');
