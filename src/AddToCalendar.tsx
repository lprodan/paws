import './AddToCalendar.css'
import {useState} from "react";
import {Dayjs} from "dayjs";
import {EVENTS, getNextDate, LoveEvent} from "./anniversary";

const isAndroid = /android/i.test(navigator.userAgent)

/** Opens a prefilled yearly all-day event; Google accepts only one event per link */
function googleUrl(event: LoveEvent, now: Dayjs) {
    const day = getNextDate(event, now)
    const params = new URLSearchParams({
        action: 'TEMPLATE',
        text: event.calendarTitle,
        dates: `${day.format('YYYYMMDD')}/${day.add(1, 'day').format('YYYYMMDD')}`,
        recur: 'RRULE:FREQ=YEARLY',
    })
    return `https://calendar.google.com/calendar/render?${params}`
}

export default function AddToCalendar({now}: { now: Dayjs }) {
    const [open, setOpen] = useState(false)

    // Dates and the 12:00 alerts live in public/anniversaries.ics
    const apple = <a key="apple" className="calendar-link" href={`${import.meta.env.BASE_URL}anniversaries.ics`}>
        Apple / Outlook
    </a>
    const google = EVENTS.map((event) =>
        <a key={event.calendarTitle} className="calendar-link" href={googleUrl(event, now)} target="_blank" rel="noreferrer">
            Google: {event.shortTitle}
        </a>)

    return <div className="calendar">
        <button type="button" aria-expanded={open} onClick={() => setOpen(!open)}>Add to calendar</button>
        <div className={open ? 'calendar-menu open' : 'calendar-menu'} inert={!open}>
            <div className="calendar-links">
                {isAndroid ? [...google, apple] : [apple, ...google]}
            </div>
        </div>
    </div>
}
