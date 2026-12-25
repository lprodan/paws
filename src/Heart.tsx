import {CSSProperties} from "react";

export const HEART_COLORS = ['#e8486f', '#ff8fab', '#ffc2d1', '#c9184a', '#d6da86']

export default function Heart({className, style}: { className: string; style: CSSProperties }) {
    return <svg className={className} style={style} viewBox="0 0 24 22">
        <path fill="currentColor" d="M12 22 2.2 12.1A6.4 6.4 0 0 1 12 3.9a6.4 6.4 0 0 1 9.8 8.2z" />
    </svg>
}
