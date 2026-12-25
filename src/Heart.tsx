import {CSSProperties} from "react";

/** From light pink to red */
export const HEART_COLORS = ['#ffd0dc', '#ffb0c4', '#ff8aa8', '#f75c80', '#e8354f', '#d0142c']

/** Drawn for a 24 × 22 view box */
export const HeartShape = () =>
    <path fill="currentColor" d="M12 22 2.2 12.1A6.4 6.4 0 0 1 12 3.9a6.4 6.4 0 0 1 9.8 8.2z" />

export default function Heart({className, style}: { className: string; style: CSSProperties }) {
    return <svg className={className} style={style} viewBox="0 0 24 22">
        <HeartShape />
    </svg>
}
