import {describe, expect, it} from "bun:test";
import {
    parsePreferenceHues,
    readThemeHues,
    THEME_STORAGE_KEY,
    writeThemeHues,
} from "../src/providers/theme/storage";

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
    it("round-trips hues through storage", () => {
        const storage = makeStorage();

        writeThemeHues({primary: 120, secondary: 200, tertiary: 300}, storage);

        expect(storage.getItem(THEME_STORAGE_KEY)).toBe('{"primary":120,"secondary":200,"tertiary":300}');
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

    it("reads only valid hues from the legacy profile preference", () => {
        expect(parsePreferenceHues('{"primary":100,"secondary":"bad","tertiary":300}'))
            .toEqual({primary: 100, tertiary: 300});
        expect(parsePreferenceHues("not-json")).toEqual({});
        expect(parsePreferenceHues(undefined)).toEqual({});
    });
});
