import { test } from "node:test";
import assert from "node:assert/strict";
import { validateSignup } from "../src/utils/validateSignup.js";

const valid = { firstName: "स्नेहा", lastName: "पाटील", phone: "9876543210", password: "sample" };

test("accepts a ten-digit contact and names in Marathi or English", () => {
  assert.equal(validateSignup(valid), null);
  assert.equal(validateSignup({ ...valid, firstName: " Mary-Jane ", lastName: "O’Neil" }), null);
});

test("rejects the complete invalid contact even if its first ten digits look valid", () => {
  for (const phone of ["", "987654321", "98765432101", "9876543210123456", "+919876543210", "98765 43210", "987654321x"]) {
    assert.equal(validateSignup({ ...valid, phone })?.field, "phone", phone);
  }
});

test("rejects empty or malformed names and short or blank passwords", () => {
  for (const field of ["firstName", "lastName"]) {
    for (const name of ["", "  ", "123", "...", "S9", "A@B"]) {
      assert.equal(validateSignup({ ...valid, [field]: name })?.field, field);
    }
  }
  for (const password of ["", "     ", "      ", "short"]) {
    assert.equal(validateSignup({ ...valid, password })?.field, "password");
  }
});
