import dayjs, {Dayjs} from 'dayjs';

export type EventId = 'met' | 'together' | 'married'

export interface LoveEvent {
    /** Texts for every event are in i18n.ts */
    id: EventId;
    start: Dayjs;
    icon: 'paw' | 'heart' | 'ring';
}

export const EVENTS: LoveEvent[] = [
    {id: 'met', start: dayjs('2017-12-15 10:27:44'), icon: 'paw'},
    {id: 'together', start: dayjs('2017-12-26 23:00:00'), icon: 'heart'},
    {id: 'married', start: dayjs('2019-03-28 11:00:00'), icon: 'ring'},
]

export interface Anniversary {
    id: EventId;
    date: Dayjs;
    years: number;
}

const anniversary = ({id, start}: LoveEvent, years: number): Anniversary => ({
    id,
    date: start.add(years, 'year'),
    years,
})

/** The closest anniversary that is still ahead */
export function getNextAnniversary(now: Dayjs): Anniversary {
    return EVENTS.map((event) => {
        const years = now.year() - event.start.year()
        const thisYear = anniversary(event, years)
        return thisYear.date.isAfter(now) ? thisYear : anniversary(event, years + 1)
    }).reduce((a, b) => b.date.isBefore(a.date) ? b : a)
}

/** The next calendar day of this event's anniversary, today included */
export function getNextDate({start}: LoveEvent, now: Dayjs): Dayjs {
    const thisYear = start.year(now.year())
    return thisYear.isBefore(now, 'day') ? start.year(now.year() + 1) : thisYear
}

const MOMENT_MS = 6000

/** True for a few seconds from the exact time of an anniversary */
export function isAnniversaryMoment(now: Dayjs): boolean {
    const today = getTodaysAnniversary(now)
    if (!today) return false
    const passed = now.diff(today.date)
    return passed >= 0 && passed < MOMENT_MS
}

/** The anniversary celebrated today, for the whole calendar day */
export function getTodaysAnniversary(now: Dayjs): Anniversary | undefined {
    return EVENTS
        .filter(({start}) => now.year() > start.year())
        .map((event) => anniversary(event, now.year() - event.start.year()))
        .find(({date}) => date.isSame(now, 'day'))
}
