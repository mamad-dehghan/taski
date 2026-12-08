import React, {useCallback, useEffect} from "react";
import {
    Button,
    Collapse,
    fillOptions,
    Input,
    Modal,
    MultiItemInput,
    Select,
    Switch,
    useToast,
} from "kitty";
import {Label} from "../UI/label/Label";
import {useFormik} from "formik";
import {TaskModel} from "../../utils/dataModels/task";
import {taskValidations} from "../../utils/modelValidations/task";
import {object} from "yup";
import {updateTaskInDatabase} from "../../utils/database/task";
import {useLiveQuery} from "dexie-react-hooks";
import {readAllCategories} from "../../utils/database/category";
import {DateAndTimePicker} from "../DateAndTimePicker/DateAndTimePicker";

type props = {
    open: boolean;
    onClose: () => void;
    task: TaskModel;
};

export const EditTodoDialog = ({open, task, onClose}: props) => {
    const categories = useLiveQuery(readAllCategories, [open]) ?? [];
    const {toast} = useToast();
    const form = useFormik<TaskModel>({
        initialValues: task,
        validationSchema: object().shape(taskValidations),
        onSubmit: async (values) => {
            try {
                await updateTaskInDatabase(values);
                toast("Task updated.", {id: `edit-task-${values.id}`});
                onClose();
            } catch (error) {
                toast(error instanceof Error ? error.message : "Could not update task.", {
                    id: `edit-task-error-${values.id}`,
                });
            }
        },
    });

    const handleDatePickerChange = useCallback((field: "startTime" | "endTime") => {
        return (value: Date) => form.setFieldValue(field, value);
    }, []);

    useEffect(() => {
        if (open) form.resetForm({values: task});
    }, [open, task]);

    return (
        <Modal isOpen={open} onClose={onClose}>
            <form style={{display: "contents"}} onSubmit={form.handleSubmit}>
                <Modal.Title>{task.title}</Modal.Title>
                <Modal.HelpText>{task.description}</Modal.HelpText>
                <Modal.Body>
                    <Input
                        fullWidth
                        autoFocus
                        id={"title"}
                        name={"title"}
                        label="title"
                        value={form.values.title}
                        hasError={form.errors["title"] !== undefined}
                        supportText={form.errors["title"]}
                        onChange={form.handleChange}
                    />
                    <Input
                        fullWidth
                        id={"description"}
                        name={"description"}
                        label="description"
                        value={form.values.description}
                        hasError={form.errors["description"] !== undefined}
                        supportText={form.errors["description"]}
                        onChange={form.handleChange}
                    />
                    <MultiItemInput
                        fullWidth
                        id={"tags"}
                        name={"tags"}
                        label="tags"
                        value={form.values.tags || ""}
                        hasError={form.errors["tags"] !== undefined}
                        supportText={form.errors["tags"]}
                        onChange={(value: string) => form.setFieldValue("tags", value, true)}
                    />
                    <Select
                        id={"priority"}
                        label="priority"
                        value={form.values.priority}
                        options={[
                            {label: "low", value: "low"},
                            {label: "medium", value: "medium"},
                            {label: "high", value: "high"},
                        ]}
                        onChange={(value) => form.setFieldValue("priority", value)}
                    />
                    <Select
                        id={"category"}
                        label="category"
                        value={form.values.categoryId}
                        options={categories.map((c) => ({value: c.id, label: c.title}))}
                        onChange={(value) => form.setFieldValue("categoryId", value)}
                    />
                    <Label label="start time" id="startTime">
                        <DateAndTimePicker
                            key={`start-${open}`}
                            buttonId="startTime"
                            value={form.values.startTime}
                            onChange={handleDatePickerChange("startTime")}
                            sections={form.values.isAllDay ? ["date"] : ["time", "date"]}
                        />
                    </Label>
                    <Label label={"All day"} id={"isAllDay"}>
                        <Switch
                            id={"isAllDay"}
                            checked={form.values.isAllDay}
                            onChange={form.handleChange}
                        />
                    </Label>
                    <Collapse isOpen={!form.values.isAllDay}>
                        <Label label="end time" id="endTime">
                            <DateAndTimePicker
                                key={`end-${open}`}
                                buttonId="endTime"
                                value={form.values.endTime}
                                onChange={handleDatePickerChange("endTime")}
                            />
                        </Label>
                    </Collapse>
                </Modal.Body>
                <Modal.Actions>
                    <Button fullWidth fill={fillOptions.outline} onClick={onClose} type="button">
                        Cancel
                    </Button>
                    <Button fullWidth disabled={!form.isValid} type="submit">
                        Update
                    </Button>
                </Modal.Actions>
            </form>
        </Modal>
    );
};
