import React from 'react';
import {Redirect, Route, Switch} from "wouter";
import AppLayout from "./providers/layout/app_layout";
import {Setting} from "./pages/setting/setting";
import {Calendar} from "./pages/calendar/Calendar";
import {useHistoryLockAbility} from "kitty";
import {todayCalendarUrl} from "./utils/calendar/calendar";
import {CALENDAR_ROUTE, SETTINGS_ROUTE} from "./routes";

export const AppRouter = React.memo(() => {
    useHistoryLockAbility();

    return (
        <AppLayout>
            <Switch>
                <Route path={CALENDAR_ROUTE} component={Calendar} />
                <Route path={SETTINGS_ROUTE} component={Setting} />
                <Route><Redirect to={todayCalendarUrl()} replace /></Route>
            </Switch>
        </AppLayout>
    );
});
