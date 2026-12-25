import './Duration.css'
import {LoveEvent} from "./anniversary";
import {Elapsed} from "./elapsed";
import {Texts} from "./i18n";
import TitleIcon from "./TitleIcon";

interface Props {
    title: string;
    icon: LoveEvent['icon'];
    value: Elapsed;
    t: Texts;
}

const DATE_UNITS = ['years', 'months', 'days'] as const
const TIME_UNITS = ['hours', 'minutes', 'seconds'] as const

export default function Duration({title, icon, value, t}: Props) {
    return <section className="duration">
        <h2 className="title"><TitleIcon name={icon} />{title}</h2>
        <div className="tiles">
            {DATE_UNITS.map((unit) => <div className="tile" key={unit}>
                <strong>{value[unit]}</strong>
                <span>{t.unit(value[unit], unit)}</span>
            </div>)}
        </div>
        <div className="time">
            {TIME_UNITS.map((unit) => <span key={unit}><strong>{value[unit]}</strong> {t.unit(value[unit], unit)}</span>)}
        </div>
    </section>
}
