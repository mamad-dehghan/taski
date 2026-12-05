import "./taskTooltip.scss";
import {CSSProperties, MouseEvent, ReactElement, useContext} from "react";
import dayjs from "dayjs";
import {Tooltip} from "kitty";
import {CalendarContext} from "../../providers/calendarContext/calendarContext";
import {CategoryModel} from "../../utils/dataModels/category";
import {TaskModel} from "../../utils/dataModels/task";

type props = {
    task: TaskModel;
    category?: CategoryModel;
    children: ReactElement<{
        onMouseEnter: (event: MouseEvent<HTMLElement>) => void;
        onMouseLeave: () => void;
    }>;
};

export const TaskTooltip = ({task, category, children}: props) => {
    const {dayjsLocal} = useContext(CalendarContext);
    const timeFormatted = dayjsLocal(dayjs(task.startTime)).format("YYYY-MM-DD HH:mm");

    return (
        <Tooltip
            title={
                <span
                    style={{"--category-color": category?.color} as CSSProperties}
                    className="task-rich-tooltip"
                >
                    <span className="task-rich-tooltip--category">{category?.title}</span>
                    <span className="task-rich-tooltip--content">
                        <span className="task-rich-tooltip--title">
                            <b>{task.title}</b>
                        </span>
                        <span className="task-rich-tooltip--priority">
                            <b>Priority:</b> {task.priority}
                        </span>
                        <span className="task-rich-tooltip--time">
                            <b>Start Time:</b> {timeFormatted}
                        </span>
                    </span>
                </span>
            }
        >
            {children}
        </Tooltip>
    );
};
