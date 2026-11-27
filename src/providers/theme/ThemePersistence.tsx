import {useEffect} from "react";
import {useTheme} from "kitty";
import {writeThemeHues} from "./storage";

export const ThemePersistence = () => {
    const {theme} = useTheme()

    useEffect(() => {
        writeThemeHues({
            primary: theme["--primary-hue-theme"],
            secondary: theme["--secondary-hue-theme"],
            tertiary: theme["--tertiary-hue-theme"],
        });
    }, [theme]);

    return null
}
