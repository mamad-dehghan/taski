import {describe, expect, it} from "bun:test";
import {existsSync, readFileSync} from "node:fs";
import {join} from "node:path";

describe("PWA manifest", () => {
    it("leaves the manifest link to vite-plugin-pwa", () => {
        const html = readFileSync(join(import.meta.dir, "../index.html"), "utf8");

        expect(html).not.toContain('rel="manifest"');
        expect(existsSync(join(import.meta.dir, "../public/site.webmanifest"))).toBe(false);
    });
});
