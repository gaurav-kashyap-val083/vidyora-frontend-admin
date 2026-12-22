// ⚠️ verify: the docs do not state an admin idle timeout; these follow the SOC 2 rule
// (access token <= 15 min, idle and absolute timeouts). Change here, not in components.
export const ADMIN_IDLE_TIMEOUT_MS = 15 * 60 * 1000;
export const ADMIN_IDLE_WARNING_MS = 2 * 60 * 1000;
