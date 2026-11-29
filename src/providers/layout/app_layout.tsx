import React, {ReactNode, useContext, useMemo, useState} from 'react';
import {AppHeader} from "./app_header";
import {AppSidebar} from "./app_sidebar";
import {CalendarProvider} from "../calendarContext/CalendarProvider";
import {colorOptions, FAB, fillOptions, IconButton, Tooltip, useTheme} from "kitty";
import {CalendarIcon, GearIcon, MoonIcon, PlusCircleIcon, RowsIcon, SunDimIcon} from "@phosphor-icons/react";
import {AddTodoDialog} from "../../components/dialogs/AddTask";
import {CalendarContext} from "../calendarContext/calendarContext";
import {TaskDialogHost} from "../../components/dialogs/TaskDialogHost";
import {useUiStore} from "../../stores/ui";
import {useLocation} from "wouter";
import './app_layout.scss'
import dayjs from "dayjs";
import {StorageNotice} from "../storage/StorageNotice";

type props = {
    children: ReactNode
}

const AppLayout = ({children}: props) => {
    const [addOpen, setAddOpen] = useState(false)

    return (
        <div className='app-layout'>
            <CalendarProvider>
                <AppHeader />
                <AppSidebar />
                <div className='app scroller'>
                    {children}
                </div>
                <AddTaskFab onClick={() => setAddOpen(true)} />
                <MobileNav onAdd={() => setAddOpen(true)} />
                <AddTaskDialog open={addOpen} onClose={() => setAddOpen(false)} />
                <TaskDialogHost />
                <StorageNotice />
            </CalendarProvider>
        </div>
    );
};

export default AppLayout;

const AddTaskFab = ({onClick}: { onClick: () => void }) => {
    const {mode, day} = useContext(CalendarContext)
    if (!day || !mode)
        return <></>
    return (
        <div className="add-todo-fab">
            <Tooltip title="add task">
                <FAB
                    Icon={PlusCircleIcon}
                    aria-label="add task"
                    colorMode={colorOptions.tertiary}
                    onClick={onClick}
                />
            </Tooltip>
        </div>
    )
}

const AddTaskDialog = ({open, onClose}: { open: boolean, onClose: () => void }) => {
    const {day} = useContext(CalendarContext)
    const startTime = useMemo(() => day ?
        dayjs(day).set('hour', (new Date()).getHours()).set('minute', (new Date()).getMinutes())
        : undefined, [day])
    if (!day)
        return <></>
    return (
        <AddTodoDialog
            key={startTime?.toDate().toString()}
            initialValues={{
                startTime: startTime?.toDate(),
                endTime: startTime?.add(1, 'hour').toDate(),
            }}
            open={open}
            onClose={onClose} />
    )
}

const MobileNav = ({onAdd}: { onAdd: () => void }) => {
    const [, navigate] = useLocation()
    const {darkMode, setDarkMode} = useTheme()
    const activePanel = useUiStore(state => state.activePanel)
    const togglePanel = useUiStore(state => state.togglePanel)

    return (
        <nav className="bottom-nav" aria-label="Main navigation">
            <IconButton
                Icon={CalendarIcon}
                aria-label="calendar panel"
                fill={fillOptions.link}
                dataFocused={activePanel === "calendar"}
                enable={activePanel === "calendar"}
                onClick={() => togglePanel("calendar")} />
            <IconButton
                Icon={RowsIcon}
                aria-label="categories panel"
                fill={fillOptions.link}
                dataFocused={activePanel === "categories"}
                enable={activePanel === "categories"}
                onClick={() => togglePanel("categories")} />
            <FAB
                className="bottom-nav--add"
                Icon={PlusCircleIcon}
                aria-label="add task"
                colorMode={colorOptions.tertiary}
                onClick={onAdd} />
            <IconButton
                Icon={GearIcon}
                aria-label="settings"
                fill={fillOptions.link}
                onClick={() => navigate("/dashboard/setting")} />
            <IconButton
                Icon={darkMode ? SunDimIcon : MoonIcon}
                aria-label={darkMode ? "light mode" : "dark mode"}
                fill={fillOptions.link}
                onClick={() => setDarkMode(!darkMode)} />
        </nav>
    )
}
