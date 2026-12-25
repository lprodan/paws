import './Footer.css'
import {EVENTS} from "./anniversary";
import {HeartShape} from "./Heart";
import {Texts} from "./i18n";

export default function Footer({t}: { t: Texts }) {
    return <footer className="footer">
        <p>
            {EVENTS.map(({id, start}, i) => <span key={id}>
                <time dateTime={start.format('YYYY-MM-DD')}>{t.events[id].dateLabel} {start.format(t.dateFormat)}</time>
                {i < EVENTS.length - 1 && '\u00a0· '}
            </span>)}
        </p>
        <p>{t.madeWithLove} <svg viewBox="1 1.5 22 21.5" aria-hidden="true"><HeartShape /></svg></p>
    </footer>
}
