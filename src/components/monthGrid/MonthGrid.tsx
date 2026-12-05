import "./monthGrid.scss";
import {CSSProperties, useContext, useMemo} from "react";
import dayjs, {Dayjs} from "dayjs";
import {useLocation} from "wouter";
import {useLiveQuery} from "dexie-react-hooks";
import classNames from "classnames";
import {Button, fillOptions} from "kitty";
import {CalendarContext} from "../../providers/calendarContext/calendarContext";
import {getMonthCellTasks, useMonthObject} from "../../utils/calendar/month";
import {useWeekObject} from "../../utils/calendar/week";
import {calendarDayUrl} from "../../utils/calendar/calendar";
import {readTasksForDays, taskDayKey} from "../../utils/database/task";
import {useCategoriesById} from "../../utils/hooks/useCategoriesById";
import {useTaskDialogStore} from "../../stores/taskDialog";
import {TaskModel} from "../../utils/dataModels/task";
import {CategoryModel} from "../../utils/dataModels/category";
import {TaskTooltip} from "../taskTooltip/TaskTooltip";

type props = {
    date: Date;
};

export const MonthGrid = ({date}: props) => {
    const {dayjsLocal} = useContext(CalendarContext);
    const [, navigate] = useLocation();
    const openShow = useTaskDialogStore((state) => state.openShow);
    const categories = useCategoriesById();
    const localDay = useMemo(() => dayjsLocal(dayjs(date)), [date, dayjsLocal]);
    const monthDays = useMonthObject(localDay);
    const weekDays = useWeekObject(localDay);
    const tasksByDay =
        useLiveQuery(
            () => readTasksForDays(monthDays.map((day) => day.toDate())),
            [monthDays],
            new Map<string, TaskModel[]>()
        ) ?? new Map<string, TaskModel[]>();
    const todayKey = taskDayKey(new Date());

    return (
        <div className="month-grid">
            <div className="month-grid--weekdays">
                {weekDays.map((day) => (
                    <span key={day.toJSON()} className="month-grid--weekday">
                        {day.format("ddd")}
                    </span>
                ))}
            </div>
            <div className="month-grid--days">
                {monthDays.map((day) => (
                    <MonthCell
                        key={day.toJSON()}
                        day={day}
                        todayKey={todayKey}
                        tasks={tasksByDay.get(taskDayKey(day.toDate())) ?? []}
                        categories={categories}
                        onOpenTask={openShow}
                        onOpenDay={() => navigate(calendarDayUrl(day))}
                    />
                ))}
            </div>
        </div>
    );
};

type monthCellProps = {
    day: Dayjs;
    todayKey: string;
    tasks: TaskModel[];
    categories: Map<number, CategoryModel>;
    onOpenTask: (task: TaskModel) => void;
    onOpenDay: () => void;
};

const MonthCell = ({day, todayKey, tasks, categories, onOpenTask, onOpenDay}: monthCellProps) => {
    const {visible, more} = getMonthCellTasks(tasks);
    const categoryOf = (task: TaskModel) => categories.get(task.categoryId ?? -1);

    return (
        <div className="month-cell">
            <Button
                fill={
                    taskDayKey(day.toDate()) === todayKey ? fillOptions.outline : fillOptions.link
                }
                onClick={onOpenDay}
                className="month-cell--date"
            >
                {day.get("date")}
            </Button>
            <div className="month-cell--tasks">
                {visible.map((task) => (
                    <TaskTooltip key={task.id} task={task} category={categoryOf(task)}>
                        <button
                            type="button"
                            className={classNames("month-cell--task", task.isDone && "done")}
                            style={{"--category-color": categoryOf(task)?.color} as CSSProperties}
                            onClick={() => onOpenTask(task)}
                        >
                            {task.title}
                        </button>
                    </TaskTooltip>
                ))}
                {more > 0 ? <span className="month-cell--more">+{more}</span> : undefined}
            </div>
            {tasks.length > 0 ? (
                <span className="month-cell--count" aria-label={`${tasks.length} tasks`}>
                    {tasks.length}
                </span>
            ) : undefined}
        </div>
    );
};
