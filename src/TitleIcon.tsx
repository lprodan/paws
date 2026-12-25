import {LoveEvent} from "./anniversary";
import {HeartShape} from "./Heart";
import {PawShape} from "./Paw";

export default function TitleIcon({name}: { name: LoveEvent['icon'] }) {
    switch (name) {
        case 'paw':
            return <svg className="title-icon" viewBox="0 0 489.576 489.576" aria-hidden="true"><PawShape /></svg>
        case 'heart':
            return <svg className="title-icon heart-icon" viewBox="1 1.5 22 21.5" aria-hidden="true"><HeartShape /></svg>
        case 'ring':
            // Two linked bands: the last arc brings the left one back over the right one
            return <svg className="title-icon rings-icon" viewBox="0 4 24 16" aria-hidden="true">
                <circle className="ring-left" cx="8.3" cy="12" r="6.4" />
                <circle className="ring-right" cx="15.7" cy="12" r="6.4" />
                <path className="ring-left" d="M8.86 5.62A6.4 6.4 0 0 1 14.31 9.81" />
            </svg>
    }
}
