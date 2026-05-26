const fs = require('fs');
const path = require('path');

function walk(dir) {
  fs.readdirSync(dir).forEach(file => {
    const p = path.join(dir, file);
    if (fs.statSync(p).isDirectory()) {
      walk(p);
    } else if (p.endsWith('.tsx') || p.endsWith('.ts')) {
      let c = fs.readFileSync(p, 'utf8');
      
      // Fix the messed up fetch
      c = c.replace(/const res = await fetch\(\s*const res = await fetch\(\{process\.env\.NEXT_PUBLIC_API_URL \|\| 'http:\/\/localhost:3001'\}\/api\//g, "const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'}/api/");
      
      // Also fix cases where we messed up other fetch functions like "await fetch(      const res = await fetch({..."
      c = c.replace(/await fetch\(\s*const res = await fetch\(\{process\.env\.NEXT_PUBLIC_API_URL \|\| 'http:\/\/localhost:3001'\}\/api\//g, "await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'}/api/");

      // Also fix any remaining `http://localhost:3001/api/...` strings
      c = c.replace(/await fetch\('http:\/\/localhost:3001\/api\//g, "await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'}/api/");
      c = c.replace(/await fetch\(`http:\/\/localhost:3001\/api\//g, "await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'}/api/");
      
      fs.writeFileSync(p, c);
    }
  });
}

walk('src');
console.log('Done!');
