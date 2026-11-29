import {describe, expect, it} from "bun:test";
import {layoutTier} from "../src/providers/layout/responsive";

describe("layoutTier", () => {
    it("uses the app breakpoints", () => {
        expect(layoutTier(360)).toBe("phone");
        expect(layoutTier(599)).toBe("phone");
        expect(layoutTier(600)).toBe("tablet");
        expect(layoutTier(1023)).toBe("tablet");
        expect(layoutTier(1024)).toBe("desktop");
        expect(layoutTier(1440)).toBe("desktop");
    });
});
