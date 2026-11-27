import {afterEach, describe, expect, it} from "bun:test";
import {notifyStorage, STORAGE_EVENT} from "../src/utils/database/database";

const originalWindow = (globalThis as { window?: unknown }).window;

afterEach(() => {
    if (originalWindow === undefined)
        delete (globalThis as { window?: unknown }).window;
    else
        (globalThis as { window?: unknown }).window = originalWindow;
});

describe("storage events", () => {
    it("dispatches a typed storage event", () => {
        const events: CustomEvent[] = [];
        (globalThis as { window?: unknown }).window = {
            dispatchEvent: (event: CustomEvent) => {
                events.push(event);
                return true;
            },
        };

        notifyStorage({type: "blocked"});

        expect(events).toHaveLength(1);
        expect(events[0]?.type).toBe(STORAGE_EVENT);
        expect(events[0]?.detail).toEqual({type: "blocked"});
    });
});
