/**
 * Logger Usage Examples
 * This file demonstrates how to use the comprehensive Logger utility
 */

import logger, { Logger } from './Logger.js';

// Example 1: Using the default logger instance
console.log('=== Default Logger Examples ===');

logger.success('Application started successfully!');
logger.info('Loading user preferences...');
logger.warning('API rate limit approaching');
logger.error('Failed to connect to database');
logger.debug('Debug information for troubleshooting');

// Example 2: Creating a custom logger with different configuration
console.log('\n=== Custom Logger Examples ===');

const customLogger = new Logger({
  prefix: 'MyApp',
  dateFormat: 'TIME_ONLY',
  showIcons: true,
  debugMode: true
});

customLogger.success('Custom logger initialized');
customLogger.info('Processing user request');
customLogger.warning('Memory usage is high');
customLogger.error('Validation failed');
customLogger.debug('Variable state: processing = true');

// Example 3: Grouped logging
console.log('\n=== Grouped Logging Examples ===');

logger.group('User Authentication Process');
logger.info('Validating credentials');
logger.success('User authenticated');
logger.info('Loading user profile');
logger.groupEnd();

// Example 4: Object logging
console.log('\n=== Object Logging Examples ===');

const userData = {
  id: 123,
  name: 'John Doe',
  email: 'john@example.com',
  role: 'admin'
};

logger.object('INFO', 'User Data', userData);

// Example 5: Performance timing
console.log('\n=== Performance Timing Examples ===');

logger.time('API Request');
// Simulate some work
setTimeout(() => {
  logger.timeEnd('API Request');
}, 100);

// Example 6: Different date formats
console.log('\n=== Different Date Format Examples ===');

const loggerISO = new Logger({ dateFormat: 'ISO', prefix: 'ISO' });
const loggerUS = new Logger({ dateFormat: 'US', prefix: 'US' });
const loggerEU = new Logger({ dateFormat: 'EU', prefix: 'EU' });
const loggerTime = new Logger({ dateFormat: 'TIME_ONLY', prefix: 'TIME' });

loggerISO.info('ISO format timestamp');
loggerUS.info('US format timestamp');
loggerEU.info('EU format timestamp');
loggerTime.info('Time only timestamp');

// Example 7: Dynamic configuration
console.log('\n=== Dynamic Configuration Examples ===');

logger.info('Normal logging enabled');
logger.setLevel('WARNING');
logger.info('This info message will not be shown');
logger.warning('This warning will be shown');
logger.error('This error will be shown');

// Reset to show all levels
logger.setLevel('DEBUG');
logger.enableDebug();
logger.debug('Debug mode enabled - this message will show');

export { logger, customLogger };
