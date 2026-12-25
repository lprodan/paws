import {createRandom} from "./random";
import {STARS, WIDTH} from "./skyShapes";

export interface Star {
    x: number;
    y: number;
    size: number;
}

const EXTRA_STARS = 21
/** Lowest place for a star, just above the bottom clouds */
const HORIZON = 860
const MOON = {x: 1085, y: 432, clearance: 170}

function createStars(): Star[] {
    const random = createRandom(20190328)
    // The original stars get different sizes too
    const stars: Star[] = STARS.map(([x, y]) => ({x, y, size: random(17, 32)}))

    while (stars.length < STARS.length + EXTRA_STARS) {
        const star = {
            x: random(0, WIDTH),
            // The power makes stars denser towards the top of the sky
            y: 10 + random(0, 1) ** 1.4 * HORIZON,
            // A higher power makes most of them tiny and only a few big
            size: 5 + random(0, 1) ** 3 * 23,
        }
        const isNearMoon = Math.hypot(star.x - MOON.x, star.y - MOON.y) < MOON.clearance
        const isCrowded = stars.some(({x, y, size}) => Math.hypot(star.x - x, star.y - y) < 28 + size + star.size)
        if (!isNearMoon && !isCrowded) stars.push(star)
    }
    return stars
}

export const ALL_STARS = createStars()
