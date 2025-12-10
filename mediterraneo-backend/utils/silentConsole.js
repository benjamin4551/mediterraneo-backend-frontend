// silentConsole.js — silence console.log and console.debug at runtime
// Created by automation to perform a global quiet mode.
const originalConsole = {
  log: console.log,
  debug: console.debug,
  info: console.info,
  warn: console.warn,
  error: console.error,
};

// Override log and debug to no-op
console.log = function(){};
console.debug = function(){};

module.exports = {
  restore() {
    console.log = originalConsole.log;
    console.debug = originalConsole.debug;
    console.info = originalConsole.info;
    console.warn = originalConsole.warn;
    console.error = originalConsole.error;
  }
};
