import { test } from "node:test";
import assert from "node:assert/strict";
import crypto from "node:crypto";
import { isValid } from "./verify.mjs";

const secret = "whsec_example";
const body = JSON.stringify({ type: "connection.live", livemode: false, payload: { connection_id: "c3a1" } });
const sign = (ts, b = body) => "sha256=" + crypto.createHmac("sha256", secret).update(`${ts}.${b}`).digest("hex");

test("accepts a fresh, correctly signed delivery", () => {
  const ts = String(Math.floor(Date.now() / 1000));
  assert.equal(isValid(body, ts, sign(ts), secret), true);
});

test("rejects a tampered body, a wrong secret and an old timestamp", () => {
  const ts = String(Math.floor(Date.now() / 1000));
  assert.equal(isValid(body + " ", ts, sign(ts), secret), false);
  assert.equal(isValid(body, ts, sign(ts), "other"), false);
  const old = String(Math.floor(Date.now() / 1000) - 600);
  assert.equal(isValid(body, old, sign(old), secret), false);
  assert.equal(isValid(body, ts, undefined, secret), false);
});
