import React, {useState} from 'react';
import {fillOptions, IconButton, Tooltip, useTheme} from "kitty";
import {AppSidePanel} from "./app_side_panel";
import classNames from "classnames";
import {useNavigate} from "react-router-dom";
import TaskiLogo from "/logo.svg";
import {CalendarIcon, FadersHorizontalIcon, GearIcon, MoonIcon, RowsIcon, SunDimIcon} from "@phosphor-icons/react";

type props = {}

export enum panels {
    calendar = "calendar",
    categories = "categories"
}

export const AppSidebar = ({}: props) => {
    const navigate = useNavigate()
    const [activePanel, setActivePanel] = useState<panels | undefined>(undefined)
    const onsideItemClick = (item: panels) => () =>
        setActivePanel(prevState => {
            if (prevState !== item)
                return item
            else return undefined
        })
    // TODO: add active

    return (
        <div className={classNames('app-sidebar', activePanel && 'open')}>
            <div className="app-side-menu">
                <div className="top-section">
                    <img alt={"logo"} src={TaskiLogo} className="taski-logo" />
                </div>
                <div className="center-section">
                    <Tooltip title="calendar">
                        <IconButton
                            dataFocused={activePanel === "calendar"}
                            Icon={CalendarIcon}
                            fill={fillOptions.link}
                            onClick={onsideItemClick(panels.calendar)}
                            enable={activePanel === "calendar"} />
                    </Tooltip>
                    <Tooltip title="categories">
                        <IconButton
                            dataFocused={activePanel === "categories"}
                            Icon={RowsIcon}
                            fill={fillOptions.link}
                            onClick={onsideItemClick(panels.categories)}
                            enable={activePanel==="categories"} />
                    </Tooltip>
                </div>
                <div className="bottom-section">
                    <Tooltip title="calendar">
                        <IconButton onClick={() => navigate("/dashboard/calendar/month/2023-12-20")}
                                    Icon={FadersHorizontalIcon} fill={fillOptions.link}
                                    enable={false} />
                    </Tooltip>
                    <Tooltip title="settings">
                        <IconButton onClick={() => navigate("/dashboard/setting")} Icon={GearIcon} fill={fillOptions.link}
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
            <AppSidePanel active={activePanel} />
        </div>
    );
};

const DarkModeButton = () => {
    const {darkMode, setDarkMode} = useTheme()
    return (
        <Tooltip title={darkMode ? "light mode" : "dark mode"}>
            <IconButton Icon={darkMode ? SunDimIcon : MoonIcon}
                        onClick={() => setDarkMode(!darkMode)}
                        fill={fillOptions.link}
                        enable={false}
            />
        </Tooltip>
    )
}
