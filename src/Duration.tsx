import './Duration.css'
import {Elapsed} from "./elapsed";

interface Props {
    title: string;
    value: Elapsed;
}

const UNITS = ['years', 'months', 'days', 'hours', 'minutes', 'seconds'] as const

export default function Duration({title, value}: Props) {
    return <section className="duration">
        <h2 className="title">{title}</h2>
        <div className="units">
            {UNITS.map((unit) => <div className="unit" key={unit}>
                <strong>{value[unit]}</strong>
                <span>{value[unit] === 1 ? unit.slice(0, -1) : unit}</span>
            </div>)}
        </div>
    </section>
}
