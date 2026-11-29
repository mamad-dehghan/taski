import React from 'react';
import {fillOptions, IconButton, Tooltip, useTheme} from "kitty";
import {AppSidePanel} from "./app_side_panel";
import {useLocation} from "wouter";
import TaskiLogo from "/logo.svg";
import {CalendarIcon, FadersHorizontalIcon, GearIcon, MoonIcon, RowsIcon, SunDimIcon} from "@phosphor-icons/react";
import {useUiStore} from "../../stores/ui";

type props = {}

export const AppSidebar = ({}: props) => {
    const [, navigate] = useLocation()
    const activePanel = useUiStore(state => state.activePanel)
    const togglePanel = useUiStore(state => state.togglePanel)
    // TODO: add active

    return (
        <div className='app-sidebar'>
            <div className="app-side-menu">
                <div className="top-section">
                    <img alt={"logo"} src={TaskiLogo} className="taski-logo" />
                </div>
                <div className="center-section">
                    <Tooltip title="calendar">
                        <IconButton
                            dataFocused={activePanel === "calendar"}
                            Icon={CalendarIcon}
                            aria-label="calendar panel"
                            fill={fillOptions.link}
                            onClick={() => togglePanel("calendar")}
                            enable={activePanel === "calendar"} />
                    </Tooltip>
                    <Tooltip title="categories">
                        <IconButton
                            dataFocused={activePanel === "categories"}
                            Icon={RowsIcon}
                            aria-label="categories panel"
                            fill={fillOptions.link}
                            onClick={() => togglePanel("categories")}
                            enable={activePanel==="categories"} />
                    </Tooltip>
                </div>
                <div className="bottom-section">
                    <Tooltip title="calendar">
                        <IconButton onClick={() => navigate("/dashboard/calendar/month/2023-12-20")}
                                    Icon={FadersHorizontalIcon} fill={fillOptions.link}
                                    aria-label="open month view"
                                    enable={false} />
                    </Tooltip>
                    <Tooltip title="settings">
                        <IconButton onClick={() => navigate("/dashboard/setting")} Icon={GearIcon} fill={fillOptions.link}
                                    aria-label="settings"
                                    enable={false} />
                    </Tooltip>
                    <DarkModeButton />
                </div>
                {/*<SidebarItem name={"first"} Icon={DiamondsFour}/>*/}
                {/*<SidebarItem name={"second"} Icon={DiamondsFour}/>*/}
                {/*<SidebarItem name={"third"} Icon={CalendarIcon}/>*/}
                {/*<SidebarItem name={"fourth"} Icon={CalendarCheck}/>*/}
                {/*<SidebarItem name={"fifth"} Icon={Command}/>*/}
                {/*<IconButton Icon={UserCircleIcon} fill={fillOptions.tonal} enable={true}/>*/}
                {/*<IconButton Icon={UserCircleIcon} fill={fillOptions.tonal} enable={false}/>*/}
                {/*<IconButton Icon={UserCircleIcon} fill={fillOptions.fill} enable={true}/>*/}
                {/*<IconButton Icon={UserCircleIcon} fill={fillOptions.fill} enable={false}/>*/}
                {/*<IconButton Icon={UserCircleIcon} fill={fillOptions.outline} enable={true}/>*/}
                {/*<IconButton Icon={UserCircleIcon} fill={fillOptions.outline} enable={false}/>*/}
                {/*<IconButton Icon={UserCircleIcon} fill={fillOptions.link} enable={true}/>*/}
                {/*<IconButton Icon={Article} fill={fillOptions.link} enable={false}/>*/}
                {/*<IconButton Icon={Cards} fill={fillOptions.link} enable={false}/>*/}
            </div>
            <AppSidePanel />
        </div>
    );
};

const DarkModeButton = () => {
    const {darkMode, setDarkMode} = useTheme()
    return (
        <Tooltip title={darkMode ? "light mode" : "dark mode"}>
            <IconButton Icon={darkMode ? SunDimIcon : MoonIcon}
                        aria-label={darkMode ? "light mode" : "dark mode"}
                        onClick={() => setDarkMode(!darkMode)}
                        fill={fillOptions.link}
                        enable={false}
            />
        </Tooltip>
    )
}
