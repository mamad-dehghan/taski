import {ComponentProps, createContext, ReactNode} from "react";
import {PlaceFinder} from "kitty";

export type PopupPosition = NonNullable<ComponentProps<typeof PlaceFinder>["position"]>;
export type PopupMargins = NonNullable<ComponentProps<typeof PlaceFinder>["margins"]>;

export type PopupType = {
    id: string;
    position?: PopupPosition;
    margins?: PopupMargins;
    // depth:number,
    content: ReactNode;
    targetEl: DOMRect;
    onClose: () => void;
};
type popupContextT = {
    hidePopup: (id: string) => boolean;
    togglePopup: (popup: PopupType, parentID?: string) => boolean;
    showPopup: (popup: PopupType, parentID?: string) => boolean;
    menuIsOpen: (id: string) => boolean;
};
export const PopupContext = createContext<popupContextT>({} as popupContextT);
