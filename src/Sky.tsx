import './Sky.css'
import {CSSProperties} from "react";
import {CLOUD_PADDING, FLOOR_PICTURE_TOP, FLYING_CLOUDS, FlyingCloud, MOON_PICTURE} from "./clouds";
import {HEIGHT, LIGHT_X, LIGHT_Y, STAR, WIDTH} from "./skyShapes";
import {ALL_STARS} from "./stars";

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

const starStyles = ALL_STARS.map(({x, y, size}): CSSProperties => {
    const seconds = 1.6 + Math.random() * 3
    return {
        ...place(x, y, size),
        animationDuration: `${seconds}s`,
        animationDelay: `${-Math.random() * seconds * 2}s`,
    }
})

export default function Sky({time}: { time: 'day' | 'night' }) {
    const picture = (name: string, style: CSSProperties, className = '') =>
        <img key={name} className={`picture ${className}`} src={PICTURES[`./sky/${time}-${name}.webp`]} style={style} alt="" />

    return <div className={`sky sky-${time}`} aria-hidden="true">
        <div className="scene">
            {picture('back', place(0, 0, WIDTH))}
            {time === 'night' && starStyles.map((style, i) =>
                <svg key={i} className="star" style={style} viewBox="2332.9 -605.2 94.1 94.1">
                    <path d={STAR} />
                </svg>)}
            {FLYING_CLOUDS.map((cloud) => picture(cloud.shape, cloudStyle(cloud), 'cloud'))}
            {/* The moon shines through the clouds in front of it and lights them up */}
            {time === 'night' && picture('moon', place(LIGHT_X - MOON_PICTURE / 2, LIGHT_Y - MOON_PICTURE / 2, MOON_PICTURE))}
            {picture('floor', place(0, FLOOR_PICTURE_TOP, WIDTH))}
        </div>
    </div>
}
