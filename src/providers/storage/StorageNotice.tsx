import {useEffect, useState} from "react";
import {STORAGE_EVENT, StorageEventDetail} from "../../utils/database/database";

const messageFor = (detail: StorageEventDetail): string => {
    switch (detail.type) {
        case "versionchange":
            return "A new version of Taski is available. Reload to continue.";
        case "blocked":
            return "Another tab is using an older Taski version. Close it and reload.";
        default:
            return "Taski storage is unavailable. Reload to try again.";
    }
}

export const StorageNotice = () => {
    const [detail, setDetail] = useState<StorageEventDetail | undefined>(undefined);

    useEffect(() => {
        const handler = (event: Event) => {
            setDetail((event as CustomEvent<StorageEventDetail>).detail);
        }
        window.addEventListener(STORAGE_EVENT, handler);
        return () => window.removeEventListener(STORAGE_EVENT, handler);
    }, []);

    if (!detail)
        return null

    return (
        <div
            role="alert"
            style={{
                position: "fixed",
                insetInline: "1rem",
                insetBlockEnd: "1rem",
                zIndex: 100,
                display: "flex",
                alignItems: "center",
                gap: "1rem",
                padding: "0.75rem 1rem",
                borderRadius: "var(--radius-small)",
                background: "hsl(var(--inverse-surface))",
                color: "hsl(var(--inverse-on-surface))",
                boxShadow: "0 4px 16px rgb(0 0 0 / 0.25)",
            }}>
            <span style={{flex: 1}}>{messageFor(detail)}</span>
            <button type="button" onClick={() => window.location.reload()}>
                Reload
            </button>
        </div>
    );
}
