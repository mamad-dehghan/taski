import dayjs, {Dayjs} from "dayjs";

export enum CalendarShowModel {
    day = "day",
    week = "week",
    month = "month",
    schedule = "schedule"
}

export const ORDER_MARGIN: number = 0

export const isCalendarMode = (value: string | undefined): value is CalendarShowModel =>
    value !== undefined && (Object.values(CalendarShowModel) as string[]).includes(value)

// Round-trip rejects dates the platform silently normalizes, e.g. 2024-02-31.
export const findDateFromParams = (param: string): Date | undefined => {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(param))
        return undefined
    const date = dayjs(param)
    if (!date.isValid() || date.format("YYYY-MM-DD") !== param)
        return undefined
    return date.toDate()
}

export const toRouteDate = (date: Date | Dayjs): string =>
    dayjs(date).calendar("gregory").locale("en").format("YYYY-MM-DD")

export const calendarDayUrl = (date: Date | Dayjs): string =>
    `/dashboard/calendar/day/${toRouteDate(date)}`

export const todayCalendarUrl = (): string => calendarDayUrl(new Date())
