import {describe, expect, it} from "bun:test";
import {readFileSync} from "node:fs";
import {join} from "node:path";

describe("global styles", () => {
    it("disables the modal layer backdrop blur", () => {
        const styles = readFileSync(join(import.meta.dir, "../src/base.scss"), "utf8");

        expect(styles).toMatch(/#theme-provider > \.modal-layer\s*\{[^}]*backdrop-filter:\s*none;/);
    });
});
