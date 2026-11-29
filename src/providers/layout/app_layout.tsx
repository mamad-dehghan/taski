import React, {useContext, useMemo, useState} from 'react';
import {AppHeader} from "./app_header";
import {AppSidebar} from "./app_sidebar";
import {CalendarProvider} from "../calendarContext/CalendarProvider";
import {colorOptions, FAB, Tooltip} from "kitty";
import {PlusCircleIcon} from "@phosphor-icons/react";
import {AddTodoDialog} from "../../components/dialogs/AddTask";
import {CalendarContext} from "../calendarContext/calendarContext";
import {TaskDialogHost} from "../../components/dialogs/TaskDialogHost";
import './app_layout.scss'
import dayjs from "dayjs";
import {StorageNotice} from "../storage/StorageNotice";

type props = {
    children: React.ReactNode
}

const AppLayout = ({children}: props) => {
    return (
        <div className='app-layout'>
            <CalendarProvider>
                <AppHeader />
                <AppSidebar />
                <div className='app scroller'>
                    {children}
                </div>
                <AddTodoFab />
                <TaskDialogHost />
                <StorageNotice />
            </CalendarProvider>
        </div>
    );
};

export default AppLayout;

const AddTodoFab = () => {
    const {mode, day} = useContext(CalendarContext)
    const [openAdd, setOpenAdd] = useState<boolean>(false)
    const startTime = useMemo(() => day ?
        dayjs(day).set('hour', (new Date()).getHours()).set('minute', (new Date()).getMinutes())
        : undefined, [day])
    if (!day || !mode)
        return <></>
    return (
        <>
            <div className="add-todo-fab">
                <Tooltip title="add task">
                    <FAB
                        Icon={PlusCircleIcon}
                        aria-label="add task"
                        colorMode={colorOptions.tertiary}
                        onClick={() => setOpenAdd(true)}
                    />
                </Tooltip>
            </div>
            <AddTodoDialog
                key={startTime?.toDate().toString()}
                initialValues={{
                    startTime: startTime?.toDate(),
                    endTime: startTime?.add(1,'hour').toDate(),
                }}
                open={openAdd}
                onClose={() => {
                    setOpenAdd(false)
                }} />
        </>
    )
}
