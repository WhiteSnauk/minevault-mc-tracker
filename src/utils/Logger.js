export const logger = {
  info(message, meta = null) {
    if (process.env.NODE_ENV === "test") return;
    if (meta) {
      console.log(`[INFO] ${message}`, meta);
    } else {
      console.log(`[INFO] ${message}`);
    }
  },
  warn(message, meta = null) {
    if (process.env.NODE_ENV === "test") return;
    if (meta) {
      console.warn(`[WARN] ${message}`, meta);
    } else {
      console.warn(`[WARN] ${message}`);
    }
  },
  error(message, meta = null) {
    if (meta) {
      console.error(`[ERROR] ${message}`, meta);
    } else {
      console.error(`[ERROR] ${message}`);
    }
  }
};
