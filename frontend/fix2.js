const fs = require('fs');
const path = require('path');

function walk(dir) {
  fs.readdirSync(dir).forEach(file => {
    const p = path.join(dir, file);
    if (fs.statSync(p).isDirectory()) {
      walk(p);
    } else if (p.endsWith('.tsx') || p.endsWith('.ts')) {
      let c = fs.readFileSync(p, 'utf8');
      
      // Fix the double fetch issue: "res = await fetch(        res = await fetch({process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'}/api/..."
      // This resulted from my bad regex. Let's replace it with a clean fetch call.
      c = c.replace(/res = await fetch\(\s*res = await fetch\(\{process\.env\.NEXT_PUBLIC_API_URL \|\| 'http:\/\/localhost:3001'\}\/api\/([^']+)',/g, 
                    "res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'}/api/$1`,");

      // Same for const res = await fetch( const res = await fetch
      c = c.replace(/const res = await fetch\(\s*const res = await fetch\(\{process\.env\.NEXT_PUBLIC_API_URL \|\| 'http:\/\/localhost:3001'\}\/api\/([^']+)',/g, 
                    "const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'}/api/$1`,");

      // Fix the unclosed template literal: "fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'}/api/knowledge', {"
      c = c.replace(/fetch\(`\$\{process\.env\.NEXT_PUBLIC_API_URL \|\| 'http:\/\/localhost:3001'\}\/api\/([^']+)',/g, 
                    "fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'}/api/$1`,");

      // Fix the same thing but without the comma (e.g. GET requests)
      c = c.replace(/fetch\(`\$\{process\.env\.NEXT_PUBLIC_API_URL \|\| 'http:\/\/localhost:3001'\}\/api\/([^']+)'\)/g, 
                    "fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'}/api/$1`)");

      // Fix any remaining old `http://localhost:3001...` to be a correct template literal
      c = c.replace(/fetch\('http:\/\/localhost:3001\/api\/([^']+)'/g, 
                    "fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'}/api/$1`");

      // Same for backtick strings that don't have the process.env: fetch(`http://localhost:3001/api/${id}` ...
      c = c.replace(/fetch\(`http:\/\/localhost:3001\/api\/([^`]+)`/g, 
                    "fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'}/api/$1`");

      fs.writeFileSync(p, c);
    }
  });
}

walk('src');
console.log('Done!');
