import './Countdown.css'
import {Dayjs} from "dayjs";
import {getElapsed} from "./elapsed";
import {getNextAnniversary} from "./anniversary";
import {anniversaryText, Texts} from "./i18n";

const UNITS = ['months', 'days', 'hours', 'minutes', 'seconds'] as const

export default function Countdown({now, t}: { now: Dayjs; t: Texts }) {
    const next = getNextAnniversary(now)
    const left = getElapsed(now, next.date)
    // Drop leading zeros: "1 day 5 hours…" rather than "0 months 1 day 5 hours…"
    const first = UNITS.findIndex((unit) => left[unit] > 0)

    return <p className="countdown">
        <em>{t.nextAnniversary} {anniversaryText(t, next)}</em>
        <span>{t.timeLeft} {UNITS.slice(first < 0 ? -1 : first).map((unit) =>
            `${left[unit]}\u00a0${t.unitLeft(left[unit], unit)}`).join(' ')}</span>
    </p>
}
