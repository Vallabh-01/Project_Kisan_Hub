// Older Render services used VITE_ names. Read them only on the server while
// those services migrate. vite.config.js limits client exposure to Firebase.
export function readProviderKeys(env, warn = console.warn) {
  function read(name) {
    const value = env[name]?.trim();
    if (value) return value;

    const legacyName = `VITE_${name}`;
    const legacy = env[legacyName]?.trim();
    if (legacy) {
      warn(`Using legacy ${legacyName}. Rotate the key and set ${name} on the server.`);
      return legacy;
    }

    warn(`Missing ${name}. Routes using this key will be unavailable.`);
    return undefined;
  }

  return {
    WEATHER_API_KEY: read("WEATHER_API_KEY"),
    NEWS_API_KEY: read("NEWS_API_KEY"),
    GNEWS_API_KEY: read("GNEWS_API_KEY"),
  };
}
