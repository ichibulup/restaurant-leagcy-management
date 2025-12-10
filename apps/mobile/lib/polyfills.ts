/**
 * Polyfill for DOMException in React Native
 * RTK Query expects DOMException to exist but React Native doesn't have it
 */

if (typeof global.DOMException === 'undefined') {
  // @ts-ignore
  global.DOMException = class DOMException extends Error {
    constructor(message?: string, name?: string) {
      super(message);
      this.name = name || 'DOMException';
    }
  };
}

// Export empty object for import
export {};
