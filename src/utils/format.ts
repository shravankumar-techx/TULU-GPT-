/**
 * Formats an integer or float duration in seconds as M:SS (e.g., "0:05", "1:23").
 */
export function formatDuration(seconds: number): string {
  if (Number.isNaN(seconds) || !Number.isFinite(seconds) || seconds < 0) {
    return '0:00';
  }
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
}

/**
 * Formats a Unix epoch timestamp into a 24-hour HH:MM display string.
 */
export function formatMessageTime(timestamp: number): string {
  return new Date(timestamp).toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });
}
