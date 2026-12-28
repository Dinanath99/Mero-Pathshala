import test from "node:test";
import assert from "node:assert/strict";
import { once } from "node:events";

test("Vercel API starts without optional integrations and fails closed without a database", async t => {
  process.env.VERCEL = "1";
  process.env.DOTENV_CONFIG_PATH = "/dev/null";
  delete process.env.OPENAI_API_KEY;
  delete process.env.MONGO_URI;
  delete process.env.MONGO;
  delete process.env.SECRET_KEY;
  const { default: app } = await import("../../api/handler.mjs");
  const server = app.listen(0, "127.0.0.1");
  t.after(() => server.close());
  await once(server, "listening");
  const get = path => fetch(`http://127.0.0.1:${server.address().port}/api/${path}`);
  const health = await get("health");
  assert.equal(health.status, 200);
  assert.deepEqual(await health.json(), { ok: true });
  assert.equal((await get("v1/user/profile")).status, 503);
  process.env.SECRET_KEY = "test-only";
  const courses = await get("v1/course/published-courses");
  assert.equal(courses.status, 503);
  assert.equal((await courses.json()).message, "Database unavailable");
});
