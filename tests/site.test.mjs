import test from "node:test";
import assert from "node:assert/strict";
import { getLocaleFromAcceptLanguage as language } from "../lib/locale.ts";
import { limits, validateContact } from "../lib/contact.ts";
import { localLimiter, isRateLimited } from "../lib/contactLimit.ts";

test("language weights, regions, unsupported languages and ties", () => {
  assert.equal(language("de;q=0,en;q=1"), "en");
  assert.equal(language("de;q=0.2,ru-RU;q=0.9"), "ru");
  assert.equal(language("fr,DE-at,en"), "de");
  assert.equal(language("de;q=0,english,*"), null);
  assert.equal(language(null), null);
});

const valid = { name: "Ada", email: "ada@test.example.co.uk", message: "1234567890" };

test("contact fields share length and format checks", () => {
  assert.deepEqual(validateContact(valid), {});
  for (const field of Object.keys(limits)) {
    for (const value of ["  ", "x".repeat(limits[field] + 1)]) {
      assert.ok(validateContact({ ...valid, [field]: value })[field]);
    }
  }
  assert.ok(validateContact({ ...valid, name: "a\nb" }).name);
  assert.ok(validateContact({ ...valid, email: "a@b" }).email);
  assert.ok(validateContact({ ...valid, message: "123456789 " }).message);
});

test("local limit isolates clients and frees expired capacity", () => {
  const limited = localLimiter(2);
  for (let i = 0; i < 5; i++) assert.equal(limited("a", i), false);
  assert.equal(limited("a", 5), true);
  assert.equal(limited("b", 6), false);
  assert.equal(limited("c", 7), true);
  assert.equal(limited("c", 600000), false);
});

test("shared limit checks the Redis count and rejects invalid responses", async t => {
  const original = process.env;
  process.env = { ...original };
  t.after(() => { process.env = original; });
  delete process.env.KV_REST_API_URL;
  delete process.env.KV_REST_API_TOKEN;
  process.env.UPSTASH_REDIS_REST_URL = "https://redis.example";
  process.env.UPSTASH_REDIS_REST_TOKEN = "test";
  let result = 5;
  t.mock.method(globalThis, "fetch", async (url, options) => {
    assert.equal(url, result === 5 ? "https://redis.example" : "https://kv.example");
    assert.equal(options.headers.Authorization, result === 5 ? "Bearer test" : "Bearer kv-test");
    const [command, , , key, ttl] = JSON.parse(options.body);
    assert.equal(command, "EVAL");
    assert.equal(ttl, 600);
    assert.ok(!key.includes("127.0.0.1"));
    return Response.json({ result });
  });
  assert.equal(await isRateLimited("127.0.0.1"), false);
  process.env.KV_REST_API_URL = "https://kv.example";
  await assert.rejects(isRateLimited("127.0.0.1"), /Incomplete/);
  process.env.KV_REST_API_TOKEN = "kv-test";
  result++;
  assert.equal(await isRateLimited("127.0.0.1"), true);
  result = null;
  await assert.rejects(isRateLimited("127.0.0.1"));
});
