import {memo} from "react";
import {ShowTaskDialog} from "./ShowTask";
import {EditTodoDialog} from "./EditTask";
import {useTaskDialogStore} from "../../stores/taskDialog";

export const TaskDialogHost = memo(() => {
    const task = useTaskDialogStore(state => state.task)
    const mode = useTaskDialogStore(state => state.mode)
    const close = useTaskDialogStore(state => state.close)
    const openEdit = useTaskDialogStore(state => state.openEdit)

    if (!task)
        return <></>

    return (
        <>
            <ShowTaskDialog
                open={mode === "show"}
                task={task}
                onClose={close}
                onOpenEditDialog={() => openEdit(task)} />
            <EditTodoDialog
                key={task.id}
                open={mode === "edit"}
                onClose={close}
                task={task} />
        </>
    )
})
