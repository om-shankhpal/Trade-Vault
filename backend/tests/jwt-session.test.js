import assert from "node:assert/strict";
import { describe, it } from "node:test";
import jwt from "jsonwebtoken";

import {
  generateToken,
  getTokenVersion,
  tokenMatchesUser,
} from "../src/utils/jwt.js";

process.env.JWT_SECRET = process.env.JWT_SECRET || "test-jwt-secret";
process.env.JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || "1h";

describe("JWT session invalidation", () => {
  it("embeds the current token version in newly issued tokens", () => {
    const token = generateToken("user-1", 3);
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    assert.equal(decoded.userId, "user-1");
    assert.equal(decoded.tokenVersion, 3);
  });

  it("treats missing token versions as zero for existing users and tokens", () => {
    assert.equal(getTokenVersion({}), 0);
    assert.equal(tokenMatchesUser({ userId: "user-1" }, {}), true);
  });

  it("rejects tokens issued before a password change", () => {
    const user = { tokenVersion: 2 };

    assert.equal(tokenMatchesUser({ userId: "user-1", tokenVersion: 1 }, user), false);
    assert.equal(tokenMatchesUser({ userId: "user-1", tokenVersion: 2 }, user), true);
  });
});
