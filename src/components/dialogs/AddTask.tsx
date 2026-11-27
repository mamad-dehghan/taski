import React, {useCallback, useEffect} from 'react';
import {
    Button,
    Collapse,
    fillOptions,
    Input,
    Modal,
    MultiItemInput,
    Select,
    Switch,
    useToast
} from "kitty";
import {Label} from "../UI/label/Label";
import {useFormik} from "formik";
import {TaskModel} from "../../utils/dataModels/task";
import {taskValidations} from "../../utils/modelValidations/task";
import {object} from "yup";
import {createTaskInDatabase} from "../../utils/database/task";
import {useLiveQuery} from "dexie-react-hooks";
import {readAllCategories} from "../../utils/database/category";
import {DateAndTimePicker} from "../DateAndTimePicker/DateAndTimePicker";

type props = {
    open: boolean,
    onClose: () => void,
    initialValues: Partial<Omit<TaskModel, "id">>,
}
const defaultInitialValues: Omit<TaskModel, "id"> = {
    title: "",
    description: "",
    startTime: new Date(),
    endTime: new Date(Date.now() + 2340000),
    File: undefined,
    tags: "",
    priority: "low",
    isDone: false,
    isAllDay: false,
    categoryId: undefined
}

export const AddTodoDialog = ({initialValues, open, onClose}: props) => {
    const categories = useLiveQuery(readAllCategories, [open]) ?? [];
    const {toast} = useToast()
    const form = useFormik<Omit<TaskModel, "id">>({
        initialValues: {...defaultInitialValues, ...initialValues},
        validationSchema: object().shape(taskValidations),
        onSubmit: values => {
            createTaskInDatabase(values)
                .then(() => {
                    toast('رویداد با موفقیت اضافه شد.', {id: 'success-add'})
                    onClose()
                })
                .catch((e: Error) => {
                    toast(e.message, {id: 'failed-add'})
                })
        }
    })
    useEffect(() => form.resetForm(), [open]);

    const handleDatePickerChange = useCallback((field: "startTime" | "endTime") => {
        return (value: Date) =>
            form.setFieldValue(field, value)
    }, [])

    return (
        <Modal isOpen={open} onClose={onClose}>
            <form style={{display: "contents"}} onSubmit={form.handleSubmit}>
                <Modal.Title>Add Task</Modal.Title>
                <Modal.HelpText>Creating a new task</Modal.HelpText>
                <Modal.Body>
                    <Label label={"title"} id={"title"}>
                        <Input
                            fullWidth
                            autoFocus
                            id={'title'}
                            name={'title'}
                            value={form.values.title}
                            hasError={form.errors['title'] !== undefined}
                            supportText={form.errors['title']}
                            onChange={form.handleChange} />
                    </Label>
                    <Label label={"description"} id={"description"}>
                        <Input
                            fullWidth
                            id={'description'}
                            name={'description'}
                            value={form.values.description}
                            hasError={form.errors['description'] !== undefined}
                            supportText={form.errors['description']}
                            onChange={form.handleChange} />
                    </Label>
                    <Label label={"tags"} id={"tags"}>
                        <MultiItemInput
                            fullWidth
                            id={'tags'}
                            name={'tags'}
                            value={form.values.tags || ""}
                            hasError={form.errors['tags'] !== undefined}
                            supportText={form.errors['tags']}
                            onChange={(value: string) => form.setFieldValue("tags", value, true)}
                        />
                    </Label>
                    <Label label={"priority"} id={"priority"}>
                        <Select
                            fill={fillOptions.outline}
                            id={"priority"}
                            aria-label="priority"
                            value={form.values.priority}
                            options={[
                                {label: "low", value: "low"},
                                {label: "medium", value: "medium"},
                                {label: "high", value: "high"},
                            ]}
                            onChange={(value) => form.setFieldValue("priority", value)} />
                    </Label>
                    <Label label={"category"} id={"category"}>
                        <Select
                            id={"category"}
                            aria-label="category"
                            value={form.values.categoryId}
                            options={categories.map(c => ({value: c.id, label: c.title}))}
                            onChange={(value) => form.setFieldValue("categoryId", value)}
                        />
                    </Label>
                    <Label label="start time" id="startTime">
                        <DateAndTimePicker
                            value={form.values.startTime}
                            onChange={handleDatePickerChange("startTime")}
                            sections={form.values.isAllDay ? ["date"] : ["time", "date"]}
                        />
                    </Label>
                    <Label label={"All day"} id={"isAllDay"}>
                        <Switch id={"isAllDay"} checked={form.values.isAllDay} onChange={form.handleChange} />
                    </Label>
                    <Collapse isOpen={!form.values.isAllDay}>
                        <Label label="end time" id="endTime">
                            <DateAndTimePicker
                                value={form.values.endTime}
                                onChange={handleDatePickerChange("endTime")}
                            />
                        </Label>
                    </Collapse>
                </Modal.Body>
                <Modal.Actions>
                    <Button fill={fillOptions.link} onClick={onClose} type="button">cancel</Button>
                    <Button disabled={!form.isValid} type="submit">create</Button>
                </Modal.Actions>
            </form>
        </Modal>
    );
};
