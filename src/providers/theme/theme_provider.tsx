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
import {defaultThemeHues, readThemeHues, writeThemeHues} from "./storage";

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
