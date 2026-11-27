import React from 'react';
import {Navigate, Route, Routes} from "react-router-dom";
import AppLayout from "./providers/layout/app_layout";
import {Setting} from "./pages/setting/setting";
import {Calendar} from "./pages/calendar/Calendar";
import dayjs from "dayjs";
import {useHistoryLockAbility} from "kitty";

export const AppRouter = React.memo(() => {
    useHistoryLockAbility();

    return (
        <Routes>
            <Route path='/dashboard/' element={<AppLayout />}>
                <Route path={'calendar/:mode/:day'} element={<Calendar />} />
                <Route path={'setting'} element={<Setting />} />
            </Route>
            <Route path="*"
                   element={<Navigate to={`/dashboard/calendar/day/${dayjs().format("YYYY-MM-DD")}`} replace={true}/>}
            />
        </Routes>
    );
});
