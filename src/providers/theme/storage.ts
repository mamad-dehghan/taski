export type StoredThemeHues = {
    primary: number;
    secondary: number;
    tertiary: number;
}

export const THEME_STORAGE_KEY = "taski-theme-hues";

export const defaultThemeHues: StoredThemeHues = {
    primary: 260,
    secondary: 250,
    tertiary: 20,
}

type StorageLike = Pick<Storage, "getItem" | "setItem">;

const getStorage = (storage?: StorageLike): StorageLike | undefined =>
    storage ?? (typeof localStorage !== "undefined" ? localStorage : undefined);

const isHue = (value: unknown): value is number =>
    typeof value === "number" && Number.isFinite(value) && value >= 0 && value <= 360;

export const readThemeHues = (storage?: StorageLike): StoredThemeHues | undefined => {
    try {
        const raw = getStorage(storage)?.getItem(THEME_STORAGE_KEY);
        if (!raw)
            return undefined

        const parsed = JSON.parse(raw);
        if (isHue(parsed?.primary) && isHue(parsed?.secondary) && isHue(parsed?.tertiary))
            return {primary: parsed.primary, secondary: parsed.secondary, tertiary: parsed.tertiary}
    } catch {
        return undefined
    }
    return undefined
}

export const writeThemeHues = (hues: StoredThemeHues, storage?: StorageLike): void => {
    try {
        getStorage(storage)?.setItem(THEME_STORAGE_KEY, JSON.stringify(hues));
    } catch {
        // storage can be unavailable or full; defaults still render
    }
}

export const parsePreferenceHues = (preference?: string): Partial<StoredThemeHues> => {
    if (!preference)
        return {}

    try {
        const parsed = JSON.parse(preference);
        return {
            ...(isHue(parsed?.primary) ? {primary: parsed.primary} : {}),
            ...(isHue(parsed?.secondary) ? {secondary: parsed.secondary} : {}),
            ...(isHue(parsed?.tertiary) ? {tertiary: parsed.tertiary} : {}),
        }
    } catch {
        return {}
    }
}
