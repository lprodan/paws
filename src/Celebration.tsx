import './Celebration.css'
import {CSSProperties, useState} from "react";
import Heart, {HEART_COLORS} from "./Heart";

const HEARTS = 28

const random = (min: number, max: number) => min + Math.random() * (max - min)

function createHeart(_: unknown, i: number) {
    const fall = random(8, 16)
    const sway = random(1.6, 3.2)
    return {
        // Negative delays: hearts are already spread over the screen at the start
        fall: {
            left: `${(i + Math.random()) / HEARTS * 100}%`,
            animationDuration: `${fall}s`,
            animationDelay: `${-Math.random() * fall}s`,
        } as CSSProperties,
        sway: {
            '--sway': `${random(8, 32)}px`,
            '--tilt': `${random(8, 28)}deg`,
            width: random(12, 32),
            color: HEART_COLORS[i % HEART_COLORS.length],
            animationDuration: `${sway}s`,
            animationDelay: `${-Math.random() * sway * 2}s`,
        } as CSSProperties,
    }
}

/** Hearts falling behind the card on anniversary days and whenever the button turns them on */
export default function Celebration({on}: { on: boolean }) {
    // Stays on the page until the hearts have faded out
    const [mounted, setMounted] = useState(on)
    if (on && !mounted) setMounted(true)
    const [hearts] = useState(() => Array.from({length: HEARTS}, createHeart))

    if (!mounted) return null

    return <div
        className={on ? 'celebration' : 'celebration off'}
        aria-hidden="true"
        onTransitionEnd={() => !on && setMounted(false)}
    >
        {hearts.map(({fall, sway}, i) => <div key={i} className="heart-fall" style={fall}>
            <Heart className="heart" style={sway} />
        </div>)}
    </div>
}
