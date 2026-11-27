import React from 'react';
import {Divider} from "../../../components/UI/divider/Divider";
import {updateProfile} from "../../../utils/database/profile";
import {Label} from "../../../components/UI/label/Label";
import {Input} from "../../../components/UI/input/Input";
import {Button} from "../../../components/UI/button/Button";
import {useFormik} from "formik";
import {DexieProfileModel} from "../../../utils/dataModels/profile";
import {At, User} from "@phosphor-icons/react";
import {useToast} from "../../../utils/hooks/useToast";
import {colorOptions} from "../../../providers/theme/types";

type props = {
    profile: DexieProfileModel
}

export const ProfileSection = ({profile}: props) => {
    const {toast} = useToast()
    const profileForm = useFormik<DexieProfileModel>({
        initialValues: profile,
        enableReinitialize: true,
        onSubmit: async (values) => {
            try {
                await updateProfile(values)
                toast("profile-updated", "Profile updated.", colorOptions.success)
            } catch (error) {
                toast(
                    "profile-update-error",
                    error instanceof Error ? error.message : "Could not update profile.",
                    colorOptions.error
                )
            }
        }
    })
    return (
        <form className="section" onSubmit={profileForm.handleSubmit}>
            <div className="section-header">
                <p className="section-title">Profile</p>
                <Divider type="fullWidth" />
            </div>
            <Label label={"name"} id={"name"}>
                <Input
                    id={"name"}
                    iconStart={<User/>}
                    value={profileForm.values.name}
                    onChange={profileForm.handleChange}
                />
            </Label>
            <Label label={"email"} id={"email"}>
                <Input
                    id={"email"}
                    iconStart={<At />}
                    value={profileForm.values.email}
                    onChange={profileForm.handleChange}
                />
            </Label>
            {/*<Label label={"profilePic"} id={"profilePic"}>*/}
            {/*    <Input id={"profilePic"} value={theme["--primary-hue"]} onChange={onChange("--primary-hue")} />*/}
            {/*</Label>*/}
            <Button type="submit">submit</Button>
        </form>
    );
};
