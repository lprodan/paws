export const VISIBLE_PAWS = 4

/** Every walk picks its own values from these ranges */
const PAW_SIZE = [20, 42] as const // px
const STEP_MS = [230, 600] as const
const WANDER_CHANCE = 0.5
const WANDER_ANGLE = [0.45, 0.85] as const // how far it turns off course, radians
const WANDER_LENGTH = [9, 16] as const // steps per full left-right wave

/** Relative to the paw size, so small and big animals keep the same proportions */
const STRIDE = 1.15
const SIDE_OFFSET = 0.4

interface Point {
    x: number;
    y: number;
}

/** Centre of a print and where it points, in radians */
export interface Print extends Point {
    heading: number;
}

export interface Walk {
    id: number;
    size: number;
    stepMs: number;
    prints: Print[];
}

const random = ([min, max]: readonly [number, number]) => min + Math.random() * (max - min)

/** Random point just outside the given screen edge: 0 top, 1 right, 2 bottom, 3 left */
function pointOnEdge(edge: number, width: number, height: number, margin: number): Point {
    const along = Math.random()
    switch (edge) {
        case 0: return {x: along * width, y: -margin}
        case 1: return {x: width + margin, y: along * height}
        case 2: return {x: along * width, y: height + margin}
        default: return {x: -margin, y: along * height}
    }
}

/** A walk from one random screen edge to another at any angle, either straight or wandering */
export function createWalk(id: number, width: number, height: number): Walk {
    const size = random(PAW_SIZE)
    const stride = size * STRIDE

    let start: Point, end: Point, distance: number
    do {
        const edge = Math.floor(Math.random() * 4)
        start = pointOnEdge(edge, width, height, size)
        end = pointOnEdge((edge + 1 + Math.floor(Math.random() * 3)) % 4, width, height, size)
        distance = Math.hypot(end.x - start.x, end.y - start.y)
    } while (distance < Math.min(width, height)) // skip walks that only clip a corner

    const direction = Math.atan2(end.y - start.y, end.x - start.x)
    const wander = Math.random() < WANDER_CHANCE
        ? random(WANDER_ANGLE) * (Math.random() < 0.5 ? -1 : 1)
        : 0
    const waveLength = random(WANDER_LENGTH)

    const isOffScreen = ({x, y}: Point) => x < -size || x > width + size || y < -size || y > height + size

    const prints: Print[] = []
    let {x, y} = start
    let progress = 0
    while (progress < distance || !isOffScreen({x, y})) {
        const step = prints.length
        const heading = direction + wander * Math.cos(step / waveLength * 2 * Math.PI)
        // Even steps are left paws, odd steps are right paws
        const side = size * (step % 2 === 0 ? -SIDE_OFFSET : SIDE_OFFSET)
        prints.push({x: x - Math.sin(heading) * side, y: y + Math.cos(heading) * side, heading})

        x += Math.cos(heading) * stride
        y += Math.sin(heading) * stride
        progress += Math.cos(heading - direction) * stride
    }

    return {id, size, stepMs: random(STEP_MS), prints}
}
