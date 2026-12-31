import test from "node:test";
import assert from "node:assert/strict";
import { password, required, uuid, InputError } from "../lib/validate.ts";
import { remaining, initials } from "../lib/types.ts";
test("a name cannot be blank or longer than the service accepts", () => {
  assert.equal(required("  Demo day ", "a name", 100), "Demo day");
  for (const bad of ["    ", "x".repeat(101), null, 44])
    assert.throws(() => required(bad, "a name", 100), InputError);
});
test("passwords keep whitespace and reject byte overflow", () => {
  assert.equal(password("  mango tree  ", true), "  mango tree  ");
  assert.throws(() => password("tiny", true));
  assert.throws(() => password("🍉".repeat(19), true));
  assert.throws(() => password("", false));
});
test("only complete IDs are accepted", () => {
  assert.equal(
    uuid("c19187bc-05b5-4293-b724-a88f84712cda"),
    "c19187bc-05b5-4293-b724-a88f84712cda",
  );
  for (const id of [undefined, "", "123", "x,y"]) assert.throws(() => uuid(id));
});
test("empty lists and fully completed lists have zero open tasks", () => {
  assert.equal(remaining({ tasks: [] }), 0);
  assert.equal(remaining({ tasks: [{ done: true }] }), 0);
  assert.equal(remaining({ tasks: [{ done: true }, { done: false }] }), 1);
  assert.equal(initials("Abdul Aziz"), "AA");
});
