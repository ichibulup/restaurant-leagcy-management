/**
 * Runtime path alias resolver for @/ imports
 * Works with Vercel's serverless function runtime
 * Must be imported before any @/ imports
 * 
 * This file uses CommonJS (require) so it works regardless of module system
 */

const path = require('path');
const fs = require('fs');

// Get the project root and compiled output directory
// When compiled, __dirname will be .express/lib/
// So we go up two levels to get to project root, then into .express
const projectRoot = path.resolve(__dirname, '..', '..');
const compiledRoot = path.resolve(projectRoot, '.express');

// Verify the compiled root exists
if (!fs.existsSync(compiledRoot)) {
  console.warn(`[path-resolver] Warning: Compiled directory not found at ${compiledRoot}`);
}

// Register the @ alias using module-alias
try {
  const moduleAlias = require('module-alias');
  moduleAlias.addAlias('@', compiledRoot);
  console.log(`[path-resolver] Registered @ alias to ${compiledRoot}`);
} catch (e) {
  console.error('[path-resolver] Failed to register module-alias:', e);
  // Fall through to try tsconfig-paths
}

// Also register with tsconfig-paths if available (for better compatibility)
try {
  const tsconfigPaths = require('tsconfig-paths');
  tsconfigPaths.register({
    baseUrl: compiledRoot,
    paths: {
      '@/*': ['./*']
    }
  });
  console.log(`[path-resolver] Registered tsconfig-paths with baseUrl: ${compiledRoot}`);
} catch (e) {
  // tsconfig-paths might not work in ES module context
  // module-alias will handle the path resolution
  const errorMessage = e instanceof Error ? e.message : String(e);
  console.warn('[path-resolver] tsconfig-paths registration failed (this is OK if module-alias works):', errorMessage);
}

