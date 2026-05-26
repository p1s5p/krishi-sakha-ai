/**
 * Krishi Sakha AI - Production Server Entry Point
 * This script runs the compiled NestJS application from the dist folder.
 */

const path = require('path');

// Optional: Load environment variables if not handled by the system/NestJS
// require('dotenv').config(); 

const fs = require('fs');

const mainPaths = [
  path.join(__dirname, 'dist', 'main.js'),
  path.join(__dirname, 'dist', 'src', 'main.js')
];

let mainPath = '';
for (const p of mainPaths) {
  if (fs.existsSync(p)) {
    mainPath = p;
    break;
  }
}

try {
  if (!mainPath) {
    throw { code: 'MODULE_NOT_FOUND', message: 'Could not find main.js in dist or dist/src' };
  }
  console.log('🚀 Starting Krishi Sakha AI Backend...');
  console.log(`📂 Entry point: ${mainPath}`);
  
  // Require the compiled NestJS application
  require(mainPath);
  
} catch (error) {
  console.error('❌ Failed to start the server:');
  console.error(error);
  
  if (error.code === 'MODULE_NOT_FOUND') {
    console.error('\n💡 Hint: Ensure you have built the project using "npm run build" before running this script.');
  }
  
  process.exit(1);
}
