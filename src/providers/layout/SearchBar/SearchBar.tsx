import React, {useState} from 'react';
import {IconButton, Input, Tooltip} from "kitty";
import {MagnifyingGlassIcon} from "@phosphor-icons/react";
import {fillOptions} from "kitty";
import classNames from "classnames";
import {Popup} from "../../../components/UI/popup/Popup";
import {SearchBarPopupContent} from "./SearchBarPopupContent";

type props = {}

export const SearchBar = ({}: props) => {
    const [modalTarget, setModalTarget] = useState<DOMRect | undefined>(undefined)
    return (
        <>
            <div className="header-searchbar--wrapper">
                <Tooltip title="search">
                    <IconButton onClick={(e) => setModalTarget(e.currentTarget.getBoundingClientRect())}
                                Icon={MagnifyingGlassIcon} fill={fillOptions.link} enable={false} />
                </Tooltip>
                <Input id="searchbar-input" className={classNames("header-searchbar--input", modalTarget && "open")} />

            </div>
            <Popup target={modalTarget} id={"header-search"} onClose={() => setModalTarget(undefined)}>
                <SearchBarPopupContent />
            </Popup>
        </>
    );
};
