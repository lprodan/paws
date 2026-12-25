import './Celebration.css'
import {CSSProperties, useState} from "react";

const COLORS = ['#e8486f', '#ff8fab', '#ffc2d1', '#c9184a', '#d6da86']
const HEARTS = 28

const createHeart = (_: unknown, i: number): CSSProperties => {
    const duration = 7 + Math.random() * 8
    return {
        left: `${(i + Math.random()) / HEARTS * 100}%`,
        width: 12 + Math.random() * 20,
        color: COLORS[i % COLORS.length],
        animationDuration: `${duration}s`,
        // Negative delay: hearts are already spread over the screen at the start
        animationDelay: `${-Math.random() * duration}s`,
    }
}

/** Hearts falling behind the card on anniversary days */
export default function Celebration() {
    const [hearts] = useState(() => Array.from({length: HEARTS}, createHeart))

    return <div className="celebration" aria-hidden="true">
        {hearts.map((style, i) => <svg key={i} className="heart" style={style} viewBox="0 0 24 22">
            <path fill="currentColor" d="M12 22 2.2 12.1A6.4 6.4 0 0 1 12 3.9a6.4 6.4 0 0 1 9.8 8.2z" />
        </svg>)}
    </div>
}
