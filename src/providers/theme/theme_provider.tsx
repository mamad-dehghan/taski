import {
    createContext,
    CSSProperties,
    ReactNode,
    useCallback,
    useEffect,
    useInsertionEffect,
    useMemo,
    useState
} from "react";
import classNames from "classnames";

import "./typography.scss";
import "./palette.scss";
import './index.scss'
import {getCookie, setCookie} from "typescript-cookie";
import {readProfile} from "../../utils/database/profile";
import {defaultThemeHues, parsePreferenceHues, readThemeHues, writeThemeHues} from "./storage";

export type themeT = {
    "--primary-hue": number;
    "--secondary-hue": number;
    "--tertiary-hue": number;
}

const storedTheme = readThemeHues();
const defaultTheme: themeT = {
    "--primary-hue": storedTheme?.primary ?? defaultThemeHues.primary,
    "--secondary-hue": storedTheme?.secondary ?? defaultThemeHues.secondary,
    "--tertiary-hue": storedTheme?.tertiary ?? defaultThemeHues.tertiary
}

// TODO: default is light not user schema
const defaultDarkMode = getCookie("darkMode") === "true"


type themeContextT = {
    theme: themeT,
    overrideTheme: (newTheme: Partial<themeT>) => void,
    darkMode: boolean,
    setDarkMode: (darkMode: boolean) => void
}

export const themeContext = createContext<themeContextT>({} as themeContextT)

type themeProviderT = {
    children: ReactNode,
    modify?: Partial<themeT>,
    forceDarkMode?: boolean
}

export const ThemeProvider = ({children, modify = {}, forceDarkMode}: themeProviderT) => {
    const [theme, setTheme] = useState<themeT>({...defaultTheme, ...modify})
    const [darkMode, setDarkMode] = useState<boolean>(forceDarkMode ?? defaultDarkMode)

    const setNewTheme = useCallback((newTheme: Partial<themeT>) => setTheme((prevState: themeT) => ({
        ...prevState,
        ...newTheme
    })), [])

    useEffect(() => {
        writeThemeHues({
            primary: theme["--primary-hue"],
            secondary: theme["--secondary-hue"],
            tertiary: theme["--tertiary-hue"],
        });
    }, [theme]);

    useEffect(() => {
        if (storedTheme)
            return

        let cancelled = false;
        readProfile()
            .then(profile => {
                if (cancelled || !profile)
                    return

                const migrated = parsePreferenceHues(profile.preference);
                const nextTheme: Partial<themeT> = {};
                if (migrated.primary !== undefined)
                    nextTheme["--primary-hue"] = migrated.primary;
                if (migrated.secondary !== undefined)
                    nextTheme["--secondary-hue"] = migrated.secondary;
                if (migrated.tertiary !== undefined)
                    nextTheme["--tertiary-hue"] = migrated.tertiary;

                if (Object.keys(nextTheme).length)
                    setNewTheme(nextTheme);
            })
            .catch(() => undefined);

        return () => {
            cancelled = true;
        };
    }, []);

    useEffect(() => {
        setCookie("darkMode", darkMode, {expires: 365, path: "/"})
    }, [darkMode]);

    useInsertionEffect(() => {
        document.getElementsByClassName("header-theme-color")[0]
            ?.setAttribute("content", darkMode
                ? `hsl(${theme["--primary-hue"]}, 100%, 87%)`
                : `hsl(${theme["--primary-hue"]}, 58%, 28%)`
            )
    }, [theme, darkMode]);

    const className = classNames(
        "theme-provider",
        darkMode ? "dark-theme" : "light-theme"
    )
    const content = useMemo(() => children, [])
    return (
        <themeContext.Provider
            value={{theme, overrideTheme: setNewTheme, darkMode, setDarkMode}}>
            <div className={className} style={theme as CSSProperties}>
                {content}
            </div>
        </themeContext.Provider>
    )
}
