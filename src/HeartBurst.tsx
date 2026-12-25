import './HeartBurst.css'
import {CSSProperties, useState} from "react";
import Heart, {HEART_COLORS} from "./Heart";

const HEARTS = 80

function createHeart(_: unknown, i: number) {
    const angle = Math.random() * 2 * Math.PI
    // Square root spreads hearts evenly instead of crowding the middle
    const radius = 12 + Math.sqrt(Math.random()) * 45
    return {
        '--x': `${Math.cos(angle) * radius}vmax`,
        '--y': `${Math.sin(angle) * radius * 0.8 - 8}vmax`,
        '--turn': `${Math.random() * 360 - 180}deg`,
        width: 14 + Math.random() * 30,
        color: HEART_COLORS[i % HEART_COLORS.length],
        animationDuration: `${3 + Math.random() * 1.8}s`,
        animationDelay: `${Math.random() * 0.25}s`,
    } as CSSProperties
}

/** Hearts bursting from the middle of the screen at the very moment of an anniversary */
export default function HeartBurst() {
    const [hearts] = useState(() => Array.from({length: HEARTS}, createHeart))

    return <div className="burst" aria-hidden="true">
        {hearts.map((style, i) => <Heart key={i} className="burst-heart" style={style} />)}
    </div>
}
