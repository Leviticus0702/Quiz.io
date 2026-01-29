#!/usr/bin/env node
import { execSync } from 'child_process';
import logger, { Logger } from '../../src/utils/Logger.js';

console.log('Running build test...');

try {
  // Run the build command and capture output
  execSync('npm run build', { 
    stdio: 'inherit',
    cwd: process.cwd()
  });
  logger.success('Build completed successfully - no errors detected!');
  process.exit(0);
  
} catch (error) {
  logger.error('Build failed with errors!');
  process.exit(1);
}
