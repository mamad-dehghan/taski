import React, {useEffect, useState} from 'react';
import {Button, Checkbox, colorOptions, FAB, fillOptions, Modal, useToast} from "kitty";
import {TaskModel} from "../../utils/dataModels/task";
import {PencilLineIcon} from "@phosphor-icons/react";
import {deleteTaskInDatabase, updateTaskDoneInDatabase} from "../../utils/database/task";

type props = {
    open: boolean,
    onClose: () => void,
    task?: TaskModel,
    onOpenEditDialog: () => void,
}

export const ShowTaskDialog = ({open, task, onClose, onOpenEditDialog}: props) => {
    const {toast} = useToast()
    const [isDone, setIsDone] = useState<boolean>(task?.isDone ?? false)
    const [confirmingDelete, setConfirmingDelete] = useState<boolean>(false)

    useEffect(() => {
        setIsDone(task?.isDone ?? false)
        setConfirmingDelete(false)
    }, [task?.id, task?.isDone, open])

    const handleToggleDone = async (checked: boolean) => {
        if (!task)
            return
        const previousValue = isDone
        setIsDone(checked)
        try {
            await updateTaskDoneInDatabase(task.id, checked)
            toast(
                checked ? "Task marked as done." : "Task marked as active.",
                {id: `task-done-${task.id}`}
            )
        } catch (error) {
            setIsDone(previousValue)
            toast(
                error instanceof Error ? error.message : "Could not update task.",
                {id: `task-done-error-${task.id}`}
            )
        }
    }

    const handleDelete = async () => {
        if (!task)
            return
        try {
            await deleteTaskInDatabase(task.id)
            toast("Task deleted.", {id: `task-delete-${task.id}`})
            onClose()
        } catch (error) {
            toast(
                error instanceof Error ? error.message : "Could not delete task.",
                {id: `task-delete-error-${task.id}`}
            )
        }
    }

    return (
        <Modal isOpen={open} onClose={onClose}>
            <Modal.Title>
                <div style={{display: "flex", alignItems: "center", gap: "0.5rem"}}>
                    <Checkbox
                        checked={isDone}
                        onChange={event => handleToggleDone(event.currentTarget.checked)}
                        aria-label={isDone ? "Mark task as active" : "Mark task as done"} />
                    <p style={{
                        flex: 1,
                        textDecoration: isDone ? "line-through" : undefined,
                        opacity: isDone ? 0.7 : undefined
                    }}>
                        {task?.title}
                    </p>
                    <FAB
                        Icon={PencilLineIcon}
                        aria-label="edit task"
                        onClick={onOpenEditDialog}
                    />
                </div>
            </Modal.Title>
            {
                task?.description ?
                    <Modal.HelpText>{task.description}</Modal.HelpText>
                    : undefined
            }
            <Modal.Actions>
                {
                    confirmingDelete ?
                        <>
                            <span style={{marginInlineEnd: "auto"}}>Delete this task?</span>
                            <Button
                                fullWidth
                                type="button"
                                fill={fillOptions.tonal}
                                onClick={() => setConfirmingDelete(false)}>
                                Cancel
                            </Button>
                            <Button
                                fullWidth
                                type="button"
                                colorMode={colorOptions.error}
                                onClick={handleDelete}>
                                Delete
                            </Button>
                        </>
                        :
                        <>
                            <Button
                                fullWidth
                                type="button"
                                colorMode={colorOptions.error}
                                fill={fillOptions.link}
                                onClick={() => setConfirmingDelete(true)}>
                                Delete
                            </Button>
                            <Button fullWidth onClick={onClose} type="button" fill={fillOptions.tonal}>
                                Close
                            </Button>
                        </>
                }
            </Modal.Actions>
        </Modal>
    );
};
