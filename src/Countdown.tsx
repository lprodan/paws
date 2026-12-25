import './Countdown.css'
import {Dayjs} from "dayjs";
import {getElapsed} from "./elapsed";
import {getNextAnniversary} from "./anniversary";

const UNITS = ['months', 'days', 'hours', 'minutes', 'seconds'] as const

export default function Countdown({now}: { now: Dayjs }) {
    const {date, text} = getNextAnniversary(now)
    const left = getElapsed(now, date)
    // Drop leading zeros: "1 day 5 hours…" rather than "0 months 1 day 5 hours…"
    const first = UNITS.findIndex((unit) => left[unit] > 0)

    return <p className="countdown">
        <em>Next anniversary: {text}</em>
        <span>in {UNITS.slice(first < 0 ? -1 : first).map((unit) =>
            `${left[unit]}\u00a0${left[unit] === 1 ? unit.slice(0, -1) : unit}`).join(' ')}</span>
    </p>
}
