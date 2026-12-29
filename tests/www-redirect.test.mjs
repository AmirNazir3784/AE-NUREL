import { describe, it } from "node:test";
import assert from "node:assert/strict";
import nextConfig from "../next.config.ts";

describe("www canonical redirect", () => {
  it("permanently redirects only www to the apex, preserving path", async () => {
    assert.equal(typeof nextConfig.redirects, "function");
    const redirects = await nextConfig.redirects();
    assert.deepEqual(redirects, [
      {
        source: "/:path*",
        has: [{ type: "host", value: "www.aenural.com" }],
        destination: "https://aenural.com/:path*",
        permanent: true,
      },
    ]);
    // Next passes request query values through to the destination when the
    // destination has no query of its own, so ?x=1 survives the redirect.
    assert.ok(!redirects[0].destination.includes("?"));
  });
});
