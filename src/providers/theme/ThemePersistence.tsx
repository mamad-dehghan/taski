import {useEffect} from "react";
import {useTheme} from "kitty";
import {usePreferencesStore} from "../../stores/preferences";

export const ThemePersistence = () => {
    const {theme} = useTheme()
    const setThemeHues = usePreferencesStore(state => state.setThemeHues)

    useEffect(() => {
        setThemeHues({
            primary: theme["--primary-hue-theme"],
            secondary: theme["--secondary-hue-theme"],
            tertiary: theme["--tertiary-hue-theme"],
        });
    }, [theme, setThemeHues]);

    return null
}
