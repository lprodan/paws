import dayjs, {Dayjs} from 'dayjs';

export interface LoveEvent {
    start: Dayjs;
    title: string;
    /** Reads after a number of years: "9 years together" */
    label: string;
}

export const EVENTS: LoveEvent[] = [
    {start: dayjs('2017-12-15 10:27:44'), title: 'We have known each other for:', label: 'since we met'},
    {start: dayjs('2017-12-26 23:00:00'), title: 'We have been in a relationship for:', label: 'together'},
    {start: dayjs('2019-03-28 11:00:00'), title: 'We have been married for:', label: 'of marriage'},
]

export interface Anniversary {
    date: Dayjs;
    text: string;
}

const anniversary = ({start, label}: LoveEvent, years: number): Anniversary => ({
    date: start.add(years, 'year'),
    text: `${years} ${years === 1 ? 'year' : 'years'} ${label}`,
})

/** The closest anniversary that is still ahead */
export function getNextAnniversary(now: Dayjs): Anniversary {
    return EVENTS.map((event) => {
        const years = now.year() - event.start.year()
        const thisYear = anniversary(event, years)
        return thisYear.date.isAfter(now) ? thisYear : anniversary(event, years + 1)
    }).reduce((a, b) => b.date.isBefore(a.date) ? b : a)
}

/** The anniversary celebrated today, for the whole calendar day */
export function getTodaysAnniversary(now: Dayjs): Anniversary | undefined {
    return EVENTS
        .filter(({start}) => now.year() > start.year())
        .map((event) => anniversary(event, now.year() - event.start.year()))
        .find(({date}) => date.isSame(now, 'day'))
}
