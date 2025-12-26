#!/usr/bin/env node

/**
 * JK Fancy Store - Setup Verification Script
 * Run this to check if everything is configured correctly
 */

const fs = require('fs');
const path = require('path');

console.log('\n🔍 Verifying JK Fancy Store Setup...\n');

let errors = [];
let warnings = [];

// Check 1: Node.js version
const nodeVersion = process.version;
const majorVersion = parseInt(nodeVersion.slice(1).split('.')[0]);
if (majorVersion < 18) {
  errors.push(`❌ Node.js version ${nodeVersion} is too old. Please upgrade to v18 or higher.`);
} else {
  console.log(`✅ Node.js version: ${nodeVersion}`);
}

// Check 2: package.json exists
if (fs.existsSync('package.json')) {
  console.log('✅ package.json found');
} else {
  errors.push('❌ package.json not found');
}

// Check 3: node_modules exists
if (fs.existsSync('node_modules')) {
  console.log('✅ node_modules found (dependencies installed)');
} else {
  warnings.push('⚠️  node_modules not found. Run "npm install" first.');
}

// Check 4: Firebase config
const firebaseConfigPath = 'src/firebase/config.js';
if (fs.existsSync(firebaseConfigPath)) {
  const content = fs.readFileSync(firebaseConfigPath, 'utf8');
  if (content.includes('YOUR_API_KEY')) {
    errors.push('❌ Firebase not configured. Update src/firebase/config.js with your Firebase credentials.');
  } else {
    console.log('✅ Firebase config appears to be set');
  }
} else {
  errors.push('❌ Firebase config file not found');
}

// Check 5: Required source files
const requiredFiles = [
  'src/App.jsx',
  'src/main.jsx',
  'src/index.css',
  'index.html',
  'vite.config.js',
  'tailwind.config.js'
];

requiredFiles.forEach(file => {
  if (fs.existsSync(file)) {
    console.log(`✅ ${file} exists`);
  } else {
    errors.push(`❌ Required file missing: ${file}`);
  }
});

// Check 6: Required page files
const pageFiles = [
  'src/pages/Login.jsx',
  'src/pages/Dashboard.jsx',
  'src/pages/Attendance.jsx',
  'src/pages/Billing.jsx',
  'src/pages/Stock.jsx'
];

let pagesOk = true;
pageFiles.forEach(file => {
  if (!fs.existsSync(file)) {
    errors.push(`❌ Required page missing: ${file}`);
    pagesOk = false;
  }
});

if (pagesOk) {
  console.log('✅ All page files exist');
}

// Summary
console.log('\n' + '='.repeat(50));
console.log('SETUP VERIFICATION SUMMARY');
console.log('='.repeat(50) + '\n');

if (errors.length === 0 && warnings.length === 0) {
  console.log('🎉 SUCCESS! Everything is configured correctly.\n');
  console.log('Next steps:');
  console.log('1. Run "npm run dev" to start the development server');
  console.log('2. Open http://localhost:3000 in your browser');
  console.log('3. For mobile access, use the Network URL shown\n');
} else {
  if (errors.length > 0) {
    console.log('❌ ERRORS FOUND:\n');
    errors.forEach(error => console.log(error));
    console.log('');
  }
  
  if (warnings.length > 0) {
    console.log('⚠️  WARNINGS:\n');
    warnings.forEach(warning => console.log(warning));
    console.log('');
  }
  
  console.log('Please fix the above issues and run this script again.\n');
  process.exit(1);
}
