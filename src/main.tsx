import dayjs from "dayjs";
import jalaliday from 'jalaliday'
dayjs.extend(jalaliday)

import React from 'react'
import ReactDOM from 'react-dom/client'
import {themeT, ThemeProvider, ToastProvider, TooltipProvider} from "kitty";
import {AppRouter} from "./app_router";
import {PopupProvider} from "./providers/popup/PopupProvider";
import {ErrorBoundary} from "./providers/errorBoundary/ErrorBoundary";
import {defaultThemeHues} from "./providers/theme/storage";
import {usePreferencesStore} from "./stores/preferences";
import {ThemePersistence} from "./providers/theme/ThemePersistence";

import './index.css'
import './base.scss'

const storedTheme = usePreferencesStore.getState().themeHues;
const themeModify: Partial<themeT> = {
    "--primary-hue-theme": storedTheme?.primary ?? defaultThemeHues.primary,
    "--secondary-hue-theme": storedTheme?.secondary ?? defaultThemeHues.secondary,
    "--tertiary-hue-theme": storedTheme?.tertiary ?? defaultThemeHues.tertiary,
};

ReactDOM.createRoot(document.getElementById('root') as HTMLElement).render(
    <React.StrictMode>
        <ThemeProvider modify={themeModify}>
            <ThemePersistence />
            <TooltipProvider>
                <ToastProvider>
                    <PopupProvider>
                        <ErrorBoundary>
                            <AppRouter />
                        </ErrorBoundary>
                    </PopupProvider>
                </ToastProvider>
            </TooltipProvider>
        </ThemeProvider>
    </React.StrictMode>,
)
