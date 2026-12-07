import {boolean, date, number, string} from "yup";

type taskTimeFields = {
    startTime?: Date;
    endTime?: Date;
    isAllDay?: boolean;
};

export const taskValidations = {
    // _id:number().required(),
    title: string().required(),
    description: string(),
    startTime: date().required(),
    endTime: date()
        .required()
        .test("end-after-start", "End time must be after start time.", function (value) {
            const {startTime, isAllDay} = this.parent as taskTimeFields;
            return Boolean(
                isAllDay || !value || !startTime || value.getTime() > startTime.getTime()
            );
        }),
    File: string(),
    tags: string(),
    priority: string().required().oneOf(["low", "medium", "high"]),
    isDone: boolean().required(),
    isAllDay: boolean().required(),
    categoryId: number(),
};
