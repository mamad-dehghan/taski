import React from 'react';
import {Redirect, Route, Switch} from "wouter";
import AppLayout from "./providers/layout/app_layout";
import {Setting} from "./pages/setting/setting";
import {Calendar} from "./pages/calendar/Calendar";
import {useHistoryLockAbility} from "kitty";
import {todayCalendarUrl} from "./utils/calendar/calendar";

export const AppRouter = React.memo(() => {
    useHistoryLockAbility();

    return (
        <AppLayout>
            <Switch>
                <Route path="/dashboard/calendar/:mode/:day" component={Calendar} />
                <Route path="/dashboard/setting" component={Setting} />
                <Route><Redirect to={todayCalendarUrl()} replace /></Route>
            </Switch>
        </AppLayout>
    );
});
