import {describe, expect, it} from "bun:test";
import {readThemeHues, THEME_STORAGE_KEY} from "../src/providers/theme/storage";

const makeStorage = () => {
    const values = new Map<string, string>();
    return {
        getItem: (key: string) => values.get(key) ?? null,
        setItem: (key: string, value: string) => {
            values.set(key, value);
        },
    };
};

describe("theme storage", () => {
    it("reads hues written by the previous app version", () => {
        const storage = makeStorage();
        storage.setItem(THEME_STORAGE_KEY, '{"primary":120,"secondary":200,"tertiary":300}');

        expect(readThemeHues(storage)).toEqual({primary: 120, secondary: 200, tertiary: 300});
    });

    it("ignores missing, invalid or out-of-range storage", () => {
        const storage = makeStorage();
        expect(readThemeHues(storage)).toBeUndefined();

        storage.setItem(THEME_STORAGE_KEY, "not-json");
        expect(readThemeHues(storage)).toBeUndefined();

        storage.setItem(THEME_STORAGE_KEY, '{"primary":361,"secondary":200,"tertiary":300}');
        expect(readThemeHues(storage)).toBeUndefined();
    });
});
