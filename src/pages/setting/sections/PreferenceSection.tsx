import {Button, colorOptions, Divider, Input, useTheme} from "kitty";
import {Label} from "../../../components/UI/label/Label";
import React from "react";
import {useFormik} from "formik";
import {ColorTranslator} from "colortranslator";

export const PreferenceSection = () => {
    const {theme, overrideTheme} = useTheme()
    const preferenceForm = useFormik<Record<string, number>>({
        initialValues: {
            primary: theme["--primary-hue-theme"],
            secondary: theme["--secondary-hue-theme"],
            tertiary: theme["--tertiary-hue-theme"],
        },
        enableReinitialize: true,
        onSubmit: (values) => {
            overrideTheme({
                "--primary-hue-theme": +values?.["primary"],
                "--secondary-hue-theme": +values?.["secondary"],
                "--tertiary-hue-theme": +values?.["tertiary"],
            })
        }
    })

    return (
        <form className="section" onSubmit={preferenceForm.handleSubmit}>
            <div className="section-header">
                <p className="section-title">Preference</p>
                <Divider type="fullWidth" />
            </div>
            <Label label={"primary"} id={"primary"}>
                <Input
                    id={"primary"}
                    fullWidth
                    type={"color"}
                    value={new ColorTranslator({h: +preferenceForm.values["primary"], s: "34%", l: "48%"}).HEX}
                    onChange={e => {
                        preferenceForm.setFieldValue("primary", new ColorTranslator(e.currentTarget.value).H)
                    }}
                />
            </Label>
            <Label label={"secondary"} id={"secondary"}>
                <Input id={"secondary"}
                       fullWidth
                       colorMode={colorOptions.secondary}
                       value={preferenceForm.values["secondary"] ?? 0}
                       onChange={(event) => preferenceForm.setFieldValue("secondary", +event.target.value)}
                />
            </Label>
            <Label label={"tertiary"} id={"tertiary"}>
                <Input id={"tertiary"}
                       fullWidth
                       colorMode={colorOptions.tertiary}
                       value={preferenceForm.values["tertiary"] ?? 0}
                       onChange={(event) => preferenceForm.setFieldValue("tertiary", +event.target.value)}
                />
            </Label>
            <Button type="submit">submit</Button>
        </form>
    )
}
