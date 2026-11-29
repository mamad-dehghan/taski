import {useEffect, useState} from "react";

export type LayoutTier = "phone" | "tablet" | "desktop";

export const layoutTier = (width: number): LayoutTier =>
    width < 600 ? "phone" : width < 1024 ? "tablet" : "desktop";

export const useLayoutTier = () => {
    const [tier, setTier] = useState<LayoutTier>(() => layoutTier(window.innerWidth))

    useEffect(() => {
        const update = () => setTier(layoutTier(window.innerWidth))
        window.addEventListener("resize", update)
        return () => window.removeEventListener("resize", update)
    }, [])

    return tier
}
