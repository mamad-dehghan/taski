import {useRoute} from "wouter";
import {findDateFromParams, isCalendarMode} from "../../utils/calendar/calendar";

export const useCalendarRoute = () => {
    const [isCalendar, params] = useRoute("/dashboard/calendar/:mode/:day");
    const mode = isCalendar && isCalendarMode(params?.mode) ? params.mode : undefined;
    const day = isCalendar ? findDateFromParams(params?.day ?? "") : undefined;

    return {
        isCalendar,
        mode,
        day,
        invalid: isCalendar && (!mode || !day),
    };
}
