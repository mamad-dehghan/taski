import dayjs from "dayjs";
import jalaliday from 'jalaliday'
dayjs.extend(jalaliday)

import React from 'react'
import ReactDOM from 'react-dom/client'
import {themeT, ThemeProvider, ToastProvider, TooltipProvider} from "kitty";
import {BrowserRouter} from "react-router-dom";
import {AppRouter} from "./app_router";
import {PopupProvider} from "./providers/popup/PopupProvider";
import {CalendarProvider} from "./providers/calendarContext/CalendarProvider";
import {ErrorBoundary} from "./providers/errorBoundary/ErrorBoundary";
import {readThemeHues, defaultThemeHues} from "./providers/theme/storage";
import {ThemePersistence} from "./providers/theme/ThemePersistence";

import './index.css'
import './base.scss'

const storedTheme = readThemeHues();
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
                        <BrowserRouter>
                            <CalendarProvider>
                                <ErrorBoundary>
                                    <AppRouter />
                                </ErrorBoundary>
                            </CalendarProvider>
                        </BrowserRouter>
                    </PopupProvider>
                </ToastProvider>
            </TooltipProvider>
        </ThemeProvider>
    </React.StrictMode>,
)
