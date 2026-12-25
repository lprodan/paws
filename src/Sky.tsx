import './Sky.css'
import {CSSProperties} from "react";
import {CLOUD_PADDING, FLOOR_PICTURE_TOP, FLYING_CLOUDS, FlyingCloud, MOON_PICTURE} from "./clouds";
import {HEIGHT, LIGHT_X, LIGHT_Y, STAR, WIDTH} from "./skyShapes";
import {ALL_STARS, PHONE_ONLY_STARS, Star} from "./stars";

/** Drawn in art/ and saved by scripts/render-sky.mjs: small pictures keep the page light enough for phones */
const PICTURES = import.meta.glob<string>('./sky/*.webp', {eager: true, import: 'default', query: '?url'})

/** Place on the sky, in the units of the drawing */
const place = (x: number, y: number, width: number): CSSProperties => ({
    left: `${x / WIDTH * 100}%`,
    top: `${y / HEIGHT * 100}%`,
    width: `${width / WIDTH * 100}%`,
})

/** Clouds fly from beyond the left edge to beyond the right one */
const cloudStyle = ({width, y, scale, seconds, progress}: FlyingCloud) => {
    const pictureWidth = (width + 2 * CLOUD_PADDING) * scale
    return {
        ...place(0, y - CLOUD_PADDING * scale, pictureWidth),
        '--to': `${WIDTH / pictureWidth * 100}%`,
        animationDuration: `${seconds}s`,
        animationDelay: `${-progress * seconds}s`,
    } as CSSProperties
}

const starStyle = ({x, y, size}: Star): CSSProperties => {
    const seconds = 1.6 + Math.random() * 3
    return {
        ...place(x, y, size),
        animationDuration: `${seconds}s`,
        animationDelay: `${-Math.random() * seconds * 2}s`,
    }
}

const STAR_STYLES = [
    ...ALL_STARS.map((star) => ({className: 'star', style: starStyle(star)})),
    ...PHONE_ONLY_STARS.map((star) => ({className: 'star phone-star', style: starStyle(star)})),
]

export default function Sky({time}: { time: 'day' | 'night' }) {
    // Decoded at once: the theme changes in one frame, without the plain background showing first
    const picture = (name: string, style: CSSProperties, className = '') =>
        <img key={name} className={`picture ${className}`} src={PICTURES[`./sky/${time}-${name}.webp`]} style={style} alt="" decoding="sync" />

    return <div className={`sky sky-${time}`} aria-hidden="true">
        <div className="scene">
            {picture('back', place(0, 0, WIDTH))}
            {time === 'night' && STAR_STYLES.map(({className, style}, i) =>
                <svg key={i} className={className} style={style} viewBox="2332.9 -605.2 94.1 94.1">
                    <path d={STAR} />
                </svg>)}
            {FLYING_CLOUDS.map((cloud) => picture(cloud.shape, cloudStyle(cloud), 'cloud'))}
            {/* The moon shines through the clouds in front of it and lights them up */}
            {time === 'night' && picture('moon', place(LIGHT_X - MOON_PICTURE / 2, LIGHT_Y - MOON_PICTURE / 2, MOON_PICTURE))}
            {picture('floor', place(0, FLOOR_PICTURE_TOP, WIDTH))}
        </div>
    </div>
}
