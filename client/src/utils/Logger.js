/**
 * Comprehensive Logger Utility
 * Provides colored console logging with timestamps and message types
 * Supports Success, Info, Error, Warning, and Debug log levels
 */

class Logger {
  constructor(options = {}) {
    this.colors = {
      SUCCESS: '\x1b[32m',    // Green
      INFO: '\x1b[34m',       // Blue
      ERROR: '\x1b[31m',      // Red
      WARNING: '\x1b[33m',    // Yellow
      DEBUG: '\x1b[35m',      // Magenta
      RESET: '\x1b[0m',       // Reset
      BOLD: '\x1b[1m',        // Bold
      DIM: '\x1b[2m'          // Dim
    };

    // Configuration options
    this.config = {
      showTimestamp: options.showTimestamp !== false, // Default true
      showColors: options.showColors !== false,       // Default true
      dateFormat: options.dateFormat || 'ISO',        // ISO, US, EU, or TIME_ONLY
      prefix: options.prefix || '',                   // Optional prefix for all logs
      debugMode: options.debugMode || false,          // Show debug logs
      minLevel: options.minLevel || 'DEBUG'           // Minimum log level to display
    };

    // Log levels hierarchy (lower number = higher priority)
    this.levels = {
      ERROR: 0,
      WARNING: 1,
      SUCCESS: 2,
      INFO: 3,
      DEBUG: 4
    };
  }

  /**
   * Formats the current timestamp based on configuration
   */
  getTimestamp() {
    const now = new Date();
    
    switch (this.config.dateFormat) {
      case 'US':
        return now.toLocaleString('en-US', {
          year: 'numeric',
          month: '2-digit',
          day: '2-digit',
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
          hour12: true
        });
      case 'EU':
        return now.toLocaleString('en-GB', {
          year: 'numeric',
          month: '2-digit',
          day: '2-digit',
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
          hour12: false
        });
      case 'TIME_ONLY':
        return now.toLocaleTimeString('en-US', {
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
          hour12: false
        });
      case 'ISO':
      default:
        return now.toISOString();
    }
  }

  /**
   * Builds the log preamble with timestamp and message type
   */
  buildPreamble(level) {
    let preamble = '';
    
    // Add prefix if configured
    if (this.config.prefix) {
      preamble += `[${this.config.prefix}] `;
    }
    
    // Add timestamp if enabled
    if (this.config.showTimestamp) {
      const timestamp = this.getTimestamp();
      const color = this.config.showColors ? this.colors.DIM : '';
      const reset = this.config.showColors ? this.colors.RESET : '';
      preamble += `${color}[${timestamp}]${reset} `;
    }
    
    // Add colored level indicator
    if (this.config.showColors) {
      const color = this.colors[level];
      const bold = this.colors.BOLD;
      const reset = this.colors.RESET;
      preamble += `${color}${bold}[${level}]${reset} `;
    } else {
      preamble += `[${level}] `;
    }
    
    return preamble;
  }

  /**
   * Formats the message with appropriate coloring
   */
  formatMessage(level, message) {
    if (!this.config.showColors) {
      return message;
    }
    
    const color = this.colors[level];
    const reset = this.colors.RESET;
    
    // Only color the message for ERROR and WARNING levels
    if (level === 'ERROR' || level === 'WARNING') {
      return `${color}${message}${reset}`;
    }
    
    return message;
  }

  /**
   * Checks if the log level should be displayed based on configuration
   */
  shouldLog(level) {
    // Check if debug mode is required for DEBUG logs
    if (level === 'DEBUG' && !this.config.debugMode) {
      return false;
    }
    
    // Check minimum log level
    const currentLevelPriority = this.levels[level];
    const minLevelPriority = this.levels[this.config.minLevel];
    
    return currentLevelPriority <= minLevelPriority;
  }

  /**
   * Core logging method
   */
  log(level, message, ...args) {
    if (!this.shouldLog(level)) {
      return;
    }
    
    const preamble = this.buildPreamble(level);
    const formattedMessage = this.formatMessage(level, message);
    const fullMessage = `${preamble}${formattedMessage}`;
    
    // Use appropriate console method based on level
    switch (level) {
      case 'ERROR':
        console.error(fullMessage, ...args);
        break;
      case 'WARNING':
        console.warn(fullMessage, ...args);
        break;
      case 'DEBUG':
        console.debug(fullMessage, ...args);
        break;
      case 'INFO':
      case 'SUCCESS':
      default:
        console.log(fullMessage, ...args);
        break;
    }
  }

  /**
   * Success logging method
   */
  success(message, ...args) {
    this.log('SUCCESS', message, ...args);
  }

  /**
   * Info logging method
   */
  info(message, ...args) {
    this.log('INFO', message, ...args);
  }

  /**
   * Error logging method
   */
  error(message, ...args) {
    this.log('ERROR', message, ...args);
  }

  /**
   * Warning logging method
   */
  warning(message, ...args) {
    this.log('WARNING', message, ...args);
  }

  /**
   * Warning alias
   */
  warn(message, ...args) {
    this.warning(message, ...args);
  }

  /**
   * Debug logging method
   */
  debug(message, ...args) {
    this.log('DEBUG', message, ...args);
  }

  /**
   * Group logging methods for related messages
   */
  group(label, level = 'INFO') {
    if (this.shouldLog(level)) {
      const preamble = this.buildPreamble(level);
      console.group(`${preamble}${label}`);
    }
  }

  groupCollapsed(label, level = 'INFO') {
    if (this.shouldLog(level)) {
      const preamble = this.buildPreamble(level);
      console.groupCollapsed(`${preamble}${label}`);
    }
  }

  groupEnd() {
    console.groupEnd();
  }

  /**
   * Utility method for logging objects/arrays with proper formatting
   */
  object(level, label, obj) {
    if (!this.shouldLog(level)) {
      return;
    }
    
    this.log(level, `${label}:`);
    console.table ? console.table(obj) : console.log(obj);
  }

  /**
   * Performance timing methods
   */
  time(label) {
    console.time(label);
  }

  timeEnd(label) {
    console.timeEnd(label);
  }

  /**
   * Update logger configuration
   */
  configure(newOptions) {
    this.config = { ...this.config, ...newOptions };
  }

  /**
   * Enable debug mode
   */
  enableDebug() {
    this.config.debugMode = true;
  }

  /**
   * Disable debug mode
   */
  disableDebug() {
    this.config.debugMode = false;
  }

  /**
   * Set minimum log level
   */
  setLevel(level) {
    if (this.levels.hasOwnProperty(level)) {
      this.config.minLevel = level;
    } else {
      this.error(`Invalid log level: ${level}. Valid levels are: ${Object.keys(this.levels).join(', ')}`);
    }
  }
}

// Create a default logger instance
const defaultLogger = new Logger();

// Export both the class and a default instance
export { Logger };
export default defaultLogger;

// For CommonJS compatibility
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { Logger, default: defaultLogger };
}
