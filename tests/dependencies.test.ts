import {describe, expect, it} from "bun:test";
import {readFileSync} from "node:fs";
import {join} from "node:path";

const pkg = JSON.parse(readFileSync(join(import.meta.dir, "../package.json"), "utf8"));

describe("package dependencies", () => {
    it("lists browser runtime imports as dependencies", () => {
        for (const name of ["dayjs", "classnames", "@phosphor-icons/react"]) {
            expect(pkg.dependencies[name]).toBeString();
            expect(pkg.devDependencies[name]).toBeUndefined();
        }
    });
});
