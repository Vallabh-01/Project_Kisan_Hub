import assert from "node:assert/strict";
import { test } from "node:test";
import { readProviderKeys } from "../server/providerKeys.js";
import viteConfig from "../vite.config.js";

const keys = {
  WEATHER_API_KEY: "weather-example",
  NEWS_API_KEY: "news-example",
  GNEWS_API_KEY: "scheme-example",
};
const legacy = Object.fromEntries(
  Object.entries(keys).map(([name, value]) => [`VITE_${name}`, value])
);

test("server names take priority and whitespace is removed", () => {
  const env = { ...keys, WEATHER_API_KEY: "  weather-example ", VITE_WEATHER_API_KEY: "old" };
  assert.deepEqual(readProviderKeys(env, assert.fail), keys);
});

test("older Render variable names work without logging their values", () => {
  const messages = [];
  const env = { ...legacy, NEWS_API_KEY: "   " };
  assert.deepEqual(readProviderKeys(env, (msg) => messages.push(msg)), keys);
  for (const [name, value] of Object.entries(keys)) {
    assert.ok(messages.some((msg) => msg.includes(name)));
    assert.ok(messages.every((msg) => !msg.includes(value)));
  }
});

test("missing news keys leave weather enabled and never borrow another provider's key", () => {
  const env = { WEATHER_API_KEY: keys.WEATHER_API_KEY, VITE_NEWS_API_KEY: " " };
  const result = readProviderKeys(env, () => {});
  assert.equal(result.WEATHER_API_KEY, keys.WEATHER_API_KEY);
  assert.equal(result.NEWS_API_KEY, undefined);
  assert.equal(result.GNEWS_API_KEY, undefined);
});

test("only Firebase variables are exposed through Vite", () => {
  assert.equal(viteConfig.envPrefix, "VITE_FIREBASE_");
});
