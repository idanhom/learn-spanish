/// <reference types="vite/client" />

/** App version from package.json, set by `define` in vite.config.ts (stamped on every event as `app`). */
declare const __APP_VERSION__: string;
/** Build salt (BUILD_SALT, empty by default); verify-browser's update flow builds N+1 with another one. */
declare const __BUILD_SALT__: string;
