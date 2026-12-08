import React, {memo, ReactNode, useEffect, useState} from "react";
import {PopupMargins, PopupPosition, PopupType} from "./popupContext";
import {PlaceFinder} from "kitty";
import FocusTrap from "focus-trap-react";

const defaultPosition: PopupPosition = [
    {vertical: "bottom", horizontal: "right"},
    {vertical: "bottom", horizontal: "left"},
];

// PlaceFinder hides itself for one effect tick while measuring, so focus only after it is visible.
const DeferredFocusTrap = ({
    onDeactivate,
    children,
}: {
    onDeactivate: () => void;
    children: ReactNode;
}) => {
    const [active, setActive] = useState(false);
    useEffect(() => setActive(true), []);

    return (
        <FocusTrap active={active} focusTrapOptions={{allowOutsideClick: true, onDeactivate}}>
            {children}
        </FocusTrap>
    );
};

export const SinglePopup = memo(
    ({
        popup,
        hidePopup,
        position = defaultPosition,
        margins = {container: {X: 4, Y: 4}, targetEl: {X: 0, Y: 0}},
    }: {
        popup: PopupType;
        hidePopup: (id: string) => void;
        position?: PopupPosition;
        margins?: PopupMargins;
    }) => (
        <PlaceFinder
            targetEl={popup.targetEl}
            position={position}
            margins={margins}
            className="menu1"
        >
            <DeferredFocusTrap onDeactivate={() => hidePopup(popup.id)}>
                {popup.content}
            </DeferredFocusTrap>
        </PlaceFinder>
    )
);
