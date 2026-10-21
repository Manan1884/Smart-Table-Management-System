function log(level, message, details) {
  const entry = { timestamp: new Date().toISOString(), level, message };
  if (details) entry.details = details;
  const output = JSON.stringify(entry);
  if (level === 'error') console.error(output);
  else console.log(output);
}

module.exports = {
  info: (message, details) => log('info', message, details),
  warn: (message, details) => log('warn', message, details),
  error: (message, details) => log('error', message, details)
};
