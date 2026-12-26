import assert from "node:assert/strict";
import { describe, it } from "node:test";
import express from "express";

import { createAuthRateLimiter } from "../src/middleware/rateLimit.middleware.js";

const startServer = async (limiter) => {
  const app = express();
  app.set("trust proxy", 1);
  app.post("/limited", limiter, (req, res) => {
    res.status(200).json({ success: true });
  });

  const server = await new Promise((resolve) => {
    const listener = app.listen(0, "127.0.0.1", () => resolve(listener));
  });

  const { port } = server.address();

  return {
    url: `http://127.0.0.1:${port}/limited`,
    close: () =>
      new Promise((resolve, reject) => {
        server.close((error) => (error ? reject(error) : resolve()));
      }),
  };
};

describe("auth rate limiter", () => {
  it("returns 429 with the API error envelope after the limit is exceeded", async () => {
    const limiter = createAuthRateLimiter({
      windowMs: 60 * 1000,
      limit: 2,
      message: "Too many login attempts. Please try again later.",
    });

    const server = await startServer(limiter);

    try {
      const first = await fetch(server.url, { method: "POST" });
      const second = await fetch(server.url, { method: "POST" });
      const third = await fetch(server.url, { method: "POST" });
      const body = await third.json();

      assert.equal(first.status, 200);
      assert.equal(second.status, 200);
      assert.equal(third.status, 429);
      assert.deepEqual(body, {
        success: false,
        message: "Too many login attempts. Please try again later.",
        data: null,
      });
    } finally {
      await server.close();
    }
  });
});
