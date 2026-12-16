import assert from "node:assert/strict";
import test from "node:test";
import { ownerSetupToken, setupPasswordError } from "../src/lib/owner-setup.ts";

test("owner setup accepts one complete fragment proof and refuses malformed or duplicate tokens", () => {
  const token = "a".repeat(43);
  assert.equal(ownerSetupToken(`#token=${token}`), token);
  for (const fragment of [
    "",
    "#token=",
    "#token=short",
    `#token=${token}&token=${token}`,
    `#token=${"?".repeat(43)}`,
  ])
    assert.equal(ownerSetupToken(fragment), null);
});

test("owner setup requires matching passwords within server length limits without trimming", () => {
  assert.notEqual(setupPasswordError("short", "short"), "");
  assert.notEqual(setupPasswordError("a".repeat(129), "a".repeat(129)), "");
  assert.notEqual(setupPasswordError("a".repeat(12), "b".repeat(12)), "");
  assert.equal(setupPasswordError("a".repeat(12), "a".repeat(12)), "");
  assert.equal(setupPasswordError("a".repeat(128), "a".repeat(128)), "");
  assert.equal(setupPasswordError(" a passphrase ", " a passphrase "), "");
});
