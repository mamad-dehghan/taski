import "./timeGrid.scss";
import {CSSProperties, useContext, useMemo} from "react";
import dayjs, {Dayjs} from "dayjs";
import classNames from "classnames";
import {useLocation} from "wouter";
import {useLiveQuery} from "dexie-react-hooks";
import {Button, fillOptions} from "kitty";
import {CalendarContext} from "../../providers/calendarContext/calendarContext";
import {CalendarShowModel, calendarDayUrl} from "../../utils/calendar/calendar";
import {useDayObject} from "../../utils/calendar/day";
import {useWeekObject} from "../../utils/calendar/week";
import {clampToDay, dayRangePercent} from "../../utils/calendar/dateTime";
import {readTasksForDays, taskDayKey} from "../../utils/database/task";
import {useCategoriesById} from "../../utils/hooks/useCategoriesById";
import {useTaskDialogStore} from "../../stores/taskDialog";
import {TaskModel} from "../../utils/dataModels/task";
import {CategoryModel} from "../../utils/dataModels/category";
import {TaskTooltip} from "../taskTooltip/TaskTooltip";

type props = {
    date: Date;
    mode: CalendarShowModel.day | CalendarShowModel.week;
};

export const TimeGrid = ({date, mode}: props) => {
    const {dayjsLocal} = useContext(CalendarContext);
    const [, navigate] = useLocation();
    const openShow = useTaskDialogStore((state) => state.openShow);
    const categories = useCategoriesById();
    const localDay = useMemo(() => dayjsLocal(dayjs(date)), [date, dayjsLocal]);
    const dayModel = useDayObject(localDay);
    const weekModel = useWeekObject(localDay);
    const days = mode === CalendarShowModel.day ? dayModel : weekModel;
    const tasksByDay =
        useLiveQuery(
            () => readTasksForDays(days.map((day) => day.toDate())),
            [days],
            new Map<string, TaskModel[]>()
        ) ?? new Map<string, TaskModel[]>();
    const todayKey = taskDayKey(new Date());
    const tasksForDay = (day: Dayjs) => tasksByDay.get(taskDayKey(day.toDate())) ?? [];
    const columns = `72px repeat(${days.length}, minmax(0, 1fr))`;

    return (
        <div className="time-grid">
            <div className="time-grid--header" style={{gridTemplateColumns: columns}}>
                <div className="time-grid--corner" />
                {days.map((day) => (
                    <div key={day.toJSON()} className="time-grid--day-header">
                        <span className="time-grid--weekday">{day.format("ddd")}</span>
                        <Button
                            fill={
                                taskDayKey(day.toDate()) === todayKey
                                    ? fillOptions.outline
                                    : fillOptions.link
                            }
                            className="time-grid--date"
                            onClick={() => navigate(calendarDayUrl(day))}
                        >
                            {day.get("date")}
                        </Button>
                        <div className="time-grid--all-day">
                            {tasksForDay(day)
                                .filter((task) => task.isAllDay)
                                .map((task) => (
                                    <AllDayTask
                                        key={task.id}
                                        task={task}
                                        category={categories.get(task.categoryId ?? -1)}
                                        onOpen={() => openShow(task)}
                                    />
                                ))}
                        </div>
                    </div>
                ))}
            </div>
            <div className="time-grid--body" style={{gridTemplateColumns: columns}}>
                <div className="time-grid--hours">
                    {Array.from({length: 24}).map((_, hour) => (
                        <div key={hour} className="time-grid--hour">
                            <span className="time-grid--hour-label">
                                {(hour % 12) + 1} {hour < 11 ? "AM" : "PM"}
                            </span>
                        </div>
                    ))}
                </div>
                {days.map((day) => (
                    <DayColumn
                        key={day.toJSON()}
                        day={day}
                        tasks={tasksForDay(day).filter((task) => !task.isAllDay)}
                        categories={categories}
                        onOpenTask={openShow}
                    />
                ))}
            </div>
        </div>
    );
};

type allDayTaskProps = {
    task: TaskModel;
    category?: CategoryModel;
    onOpen: () => void;
};

const AllDayTask = ({task, category, onOpen}: allDayTaskProps) => (
    <TaskTooltip task={task} category={category}>
        <button
            type="button"
            className={classNames(
                "time-grid--task",
                "time-grid--all-day-task",
                task.isDone && "done"
            )}
            style={{"--category-color": category?.color} as CSSProperties}
            onClick={onOpen}
        >
            {task.title}
        </button>
    </TaskTooltip>
);

type dayColumnProps = {
    day: Dayjs;
    tasks: TaskModel[];
    categories: Map<number, CategoryModel>;
    onOpenTask: (task: TaskModel) => void;
};

const DayColumn = ({day, tasks, categories, onOpenTask}: dayColumnProps) => (
    <div className="day-column">
        {Array.from({length: 24}).map((_, hour) => (
            <div key={hour} className="day-column--hour" />
        ))}
        {tasks.map((task) => (
            <TaskBlock
                key={task.id}
                task={task}
                day={day}
                category={categories.get(task.categoryId ?? -1)}
                onOpen={() => onOpenTask(task)}
            />
        ))}
    </div>
);

type taskBlockProps = {
    task: TaskModel;
    day: Dayjs;
    category?: CategoryModel;
    onOpen: () => void;
};

const TaskBlock = ({task, day, category, onOpen}: taskBlockProps) => {
    const range = clampToDay(task.startTime, task.endTime, day.toDate());
    const position = dayRangePercent(range);

    return (
        <TaskTooltip task={task} category={category}>
            <button
                type="button"
                className={classNames("time-grid--task", "day-column--task", task.isDone && "done")}
                style={
                    {
                        "--start": `${position.start}%`,
                        "--duration": `${position.duration}%`,
                        "--category-color": category?.color,
                    } as CSSProperties
                }
                onClick={onOpen}
            >
                {task.title}
            </button>
        </TaskTooltip>
    );
};
