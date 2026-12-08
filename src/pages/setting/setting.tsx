import React from "react";
import "./setting.scss";
import {PreferenceSection} from "./sections/PreferenceSection";
import {DataSection} from "./sections/DataSection";

export const Setting = () => {
    return (
        <main className="setting-page">
            <PreferenceSection />
            <DataSection />
        </main>
    );
};
