export function logInfo(message: string, meta?: Record<string, unknown>): void {
  const timestamp = new Date().toISOString();
  if (meta) {
    console.log(`[${timestamp}] INFO: ${message}`, JSON.stringify(meta));
  } else {
    console.log(`[${timestamp}] INFO: ${message}`);
  }
}

export function logWarn(message: string, meta?: Record<string, unknown>): void {
  const timestamp = new Date().toISOString();
  if (meta) {
    console.warn(`[${timestamp}] WARN: ${message}`, JSON.stringify(meta));
  } else {
    console.warn(`[${timestamp}] WARN: ${message}`);
  }
}

export function logError(message: string, meta?: Record<string, unknown>): void {
  const timestamp = new Date().toISOString();
  if (meta) {
    console.error(`[${timestamp}] ERROR: ${message}`, JSON.stringify(meta));
  } else {
    console.error(`[${timestamp}] ERROR: ${message}`);
  }
}
