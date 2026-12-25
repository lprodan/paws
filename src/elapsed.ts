import dayjs, {Dayjs} from 'dayjs';

export interface Elapsed {
    years: number;
    months: number;
    days: number;
    hours: number;
    minutes: number;
    seconds: number;
}

/** Calendar-accurate time from `start` to `now`: anniversaries fall on the exact date. */
export function getElapsed(start: Dayjs, now: Dayjs): Elapsed {
    let months = (now.year() - start.year()) * 12 + now.month() - start.month();
    if (start.add(months, 'month').isAfter(now)) months--;
    const afterMonths = start.add(months, 'month');

    let days = dayjs(now).startOf('day').diff(afterMonths.startOf('day'), 'day');
    if (afterMonths.add(days, 'day').isAfter(now)) days--;
    const rest = now.diff(afterMonths.add(days, 'day'), 'second');

    return {
        years: Math.floor(months / 12),
        months: months % 12,
        days,
        hours: Math.floor(rest / 3600),
        minutes: Math.floor(rest / 60) % 60,
        seconds: rest % 60,
    };
}
