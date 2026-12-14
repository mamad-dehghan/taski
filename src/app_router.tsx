import React from "react";
import {Redirect, Route, Switch, Router} from "wouter";

import AppLayout from "./providers/layout/app_layout";
import {Setting} from "./pages/setting/setting";
import {Calendar} from "./pages/calendar/Calendar";
import {useHistoryLockAbility} from "kitty";
import {todayCalendarUrl} from "./utils/calendar/calendar";
import {CALENDAR_ROUTE, SETTINGS_ROUTE} from "./routes";

const base = import.meta.env.BASE_URL.replace(/\/$/, "");

export const AppRouter = React.memo(() => {
    useHistoryLockAbility();

    return (
        <Router base={base}>
            <AppLayout>
                <Switch>
                    <Route path={CALENDAR_ROUTE} component={Calendar} />
                    <Route path={SETTINGS_ROUTE} component={Setting} />
                    <Route>
                        <Redirect to={todayCalendarUrl()} replace />
                    </Route>
                </Switch>
            </AppLayout>
        </Router>
    );
});
