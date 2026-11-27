import {Divider} from "../../../components/UI/divider/Divider";
import {Label} from "../../../components/UI/label/Label";
import {Input} from "../../../components/UI/input/Input";
import {Button} from "../../../components/UI/button/Button";
import React from "react";
import {useFormik} from "formik";
import {useTheme} from "../../../utils/hooks/useTheme";
import {colorOptions} from "../../../providers/theme/types";
import {ColorTranslator} from "colortranslator";

export const PreferenceSection = () => {
    const {theme, overrideTheme} = useTheme()
    const preferenceForm = useFormik<Record<string, number>>({
        initialValues: {
            primary: theme["--primary-hue"],
            secondary: theme["--secondary-hue"],
            tertiary: theme["--tertiary-hue"],
        },
        enableReinitialize: true,
        onSubmit: (values) => {
            overrideTheme({
                "--primary-hue": +values?.["primary"],
                "--secondary-hue": +values?.["secondary"],
                "--tertiary-hue": +values?.["tertiary"],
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
                    type={"color"}
                    value={new ColorTranslator({h: +preferenceForm.values["primary"], s: "34%", l: "48%"}).HEX}
                    onChange={e => {
                        preferenceForm.setFieldValue("primary", new ColorTranslator(e.currentTarget.value).H)
                    }}
                />
            </Label>
            <Label label={"secondary"} id={"secondary"}>
                <Input id={"secondary"}
                       color={colorOptions.secondary}
                       value={preferenceForm.values["secondary"] ?? 0}
                       onChange={(event) => preferenceForm.setFieldValue("secondary", +event.target.value)}
                />
            </Label>
            <Label label={"tertiary"} id={"tertiary"}>
                <Input id={"tertiary"}
                       color={colorOptions.tertiary}
                       value={preferenceForm.values["tertiary"] ?? 0}
                       onChange={(event) => preferenceForm.setFieldValue("tertiary", +event.target.value)}
                />
            </Label>
            <Button type="submit">submit</Button>
        </form>
    )
}
