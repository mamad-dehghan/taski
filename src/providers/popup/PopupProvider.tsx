import React, {ReactNode, useCallback, useState} from "react";
import {createPortal} from "react-dom";
import {PopupContext, PopupType} from "./popupContext";
import {AppLayer} from "kitty";
import {SinglePopup} from "./SinglePopup";
import "./popupProvider.scss";

type props = {
    children: ReactNode;
};
export const PopupProvider = ({children}: props) => {
    const [menus, setMenus] = useState<PopupType[]>([]);

    const hidePopup = useCallback(
        (id: string) => {
            let status = false;
            setMenus((prevState) => {
                const index = prevState.findIndex((item) => item.id === id);
                if (index > -1) {
                    const remove = prevState.slice(index).reverse();
                    remove.forEach((item) => {
                        item.onClose();
                    });
                    status = true;
                    return [...prevState.slice(0, index)];
                } else return prevState;
            });
            return status;
        },
        [setMenus]
    );

    const showPopup = useCallback(
        (menu: PopupType, parentID?: string) => {
            let status = false;
            setMenus((prevState) => {
                const currentIndex = prevState.findIndex((item) => item.id === menu.id);
                if (currentIndex > -1) return prevState;

                if (parentID) {
                    const parentIndex = prevState.findIndex((item) => item.id === parentID);
                    if (parentIndex > -1) {
                        prevState
                            .slice(parentIndex + 1)
                            .reverse()
                            .forEach((item) => {
                                item.onClose();
                            });
                        status = true;
                        return [...prevState.slice(0, parentIndex + 1), menu];
                    } else {
                        throw new Error("can not find parent id");
                    }
                } else {
                    status = true;
                    return [menu];
                }
            });
            return status;
        },
        [setMenus]
    );

    const clearAll = useCallback(() => {
        setMenus((prevState) => {
            prevState.reverse().forEach((item) => {
                item.onClose();
            });
            return [];
        });
    }, []);
    const target =
        typeof document !== "undefined" ? document.getElementById("theme-provider") : null;
    return (
        <PopupContext.Provider
            value={{
                showPopup,
                hidePopup,
            }}
        >
            {children}
            {target && menus.length > 0
                ? createPortal(
                      <AppLayer
                          className="menu-section"
                          blockBottomLayers
                          closeOnEscape
                          onClose={clearAll}
                          onClick={clearAll}
                      >
                          {menus.map((item) => (
                              <div
                                  key={item.id + "out"}
                                  className="menu-section"
                                  onClick={(event) => {
                                      event.stopPropagation();
                                      hidePopup(item.id);
                                  }}
                              >
                                  <SinglePopup
                                      hidePopup={hidePopup}
                                      popup={item}
                                      margins={item.margins}
                                      position={item.position}
                                  />
                              </div>
                          ))}
                      </AppLayer>,
                      target
                  )
                : null}
        </PopupContext.Provider>
    );
};
