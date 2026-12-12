/**
 * Formats a Date object or DATETIME string to an IST offset-aware ISO string (YYYY-MM-DDTHH:mm:ss+05:30)
 */
function toISTString(dateInput) {
  if (!dateInput) return null;
  const d = new Date(dateInput);
  if (isNaN(d.getTime())) return dateInput;

  // Convert to IST timestamp
  const utc = d.getTime() + d.getTimezoneOffset() * 60000;
  const istOffsetMs = 5.5 * 60 * 60 * 1000;
  const istDate = new Date(utc + istOffsetMs);

  const pad = (n) => String(n).padStart(2, '0');
  const year = istDate.getFullYear();
  const month = pad(istDate.getMonth() + 1);
  const day = pad(istDate.getDate());
  const hours = pad(istDate.getHours());
  const minutes = pad(istDate.getMinutes());
  const seconds = pad(istDate.getSeconds());

  return `${year}-${month}-${day}T${hours}:${minutes}:${seconds}+05:30`;
}

/**
 * Strips sensitive fields like password_hash and formats timestamps
 */
function sanitizeUser(user) {
  if (!user) return null;
  const { password_hash, ...safeUser } = user;

  if (safeUser.created_at) {
    safeUser.created_at = toISTString(safeUser.created_at);
  }
  if (safeUser.updated_at) {
    safeUser.updated_at = toISTString(safeUser.updated_at);
  }

  return safeUser;
}

module.exports = {
  toISTString,
  sanitizeUser
};
