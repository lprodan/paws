/**
 * How many steps a print stays: it is solid while the foot is on the ground and dissolves
 * around the time the same foot lands again, so about four of them are always clear
 */
export const PRINT_LIFE = 4.5

/** Every walk picks its own values from these ranges */
const PAW_SIZE = [20, 42] as const // px
/** On phones the whole cat has to fit: the short side of the screen is at least this many paws */
const SCREEN_IN_PAWS = 12
const MIN_SCREEN = 200
const STEP_MS = [90, 150] as const // between two feet landing
const WANDER_CHANCE = 0.5
const WANDER_ANGLE = [0.45, 0.85] as const // how far it turns off course, radians
const WANDER_LENGTH = [18, 32] as const // distance of a full left-right wave, in paw sizes

/** The track is measured in small units, relative to the paw size so all cats keep the same proportions */
const UNIT = 0.28
const SIDE_OFFSET = 0.8

/** Units the cat moves forward while each foot steps once */
const STRIDE = 12

/**
 * How a real cat walks: hind foot, then the front foot of the same side, then the other side.
 * `at` is where the foot lands along the track. The numbers keep all four prints at least half a stride apart.
 */
const GAIT = [
    {side: -1, at: 0, scale: 0.9}, // left hind
    {side: -1, at: 18, scale: 1}, // left front
    {side: 1, at: 6, scale: 0.9}, // right hind
    {side: 1, at: 24, scale: 1}, // right front
]
/** Room for the whole cat outside the screen before and after the walk */
const BODY = 26

/** Walks with fewer prints or with a smaller share of them on the screen are thrown away */
const MIN_PRINTS = 10
const MIN_VISIBLE = 0.9

interface Point {
    x: number;
    y: number;
}

/** Centre of a print and where it points, in radians */
export interface Print extends Point {
    heading: number;
    /** Hind paws are a little smaller */
    scale: number;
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
export function createWalk(id: number, screenWidth: number, screenHeight: number): Walk {
    // Pages opened in the background can report an empty screen, where no walk would ever end
    const width = Math.max(screenWidth, MIN_SCREEN)
    const height = Math.max(screenHeight, MIN_SCREEN)
    const size = Math.min(random(PAW_SIZE), Math.min(width, height) / SCREEN_IN_PAWS)
    const unit = size * UNIT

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

    // The line under the middle of the cat
    const track: (Point & { heading: number })[] = []
    const headingAt = (i: number) => direction + wander * Math.cos(i * UNIT / waveLength * 2 * Math.PI)
    const first = headingAt(0)
    let x = start.x - Math.cos(first) * unit * BODY
    let y = start.y - Math.sin(first) * unit * BODY
    const advance = (heading: number) => {
        track.push({x, y, heading})
        x += Math.cos(heading) * unit
        y += Math.sin(heading) * unit
    }

    for (let i = 0; i < BODY; i++) advance(first)
    let progress = 0
    let heading = first
    for (let i = 0; progress < distance || !isOffScreen({x, y}); i++) {
        heading = headingAt(i)
        advance(heading)
        progress += Math.cos(heading - direction) * unit
    }
    for (let i = 0; i < BODY; i++) advance(heading)

    const prints: Print[] = []
    for (let step = 0; ; step++) {
        const {side, at, scale} = GAIT[step % GAIT.length]
        const point = track[Math.floor(step / GAIT.length) * STRIDE + at]
        if (!point) break
        const offset = side * size * SIDE_OFFSET
        prints.push({
            x: point.x - Math.sin(point.heading) * offset,
            y: point.y + Math.cos(point.heading) * offset,
            heading: point.heading,
            scale,
        })
    }
    // No waiting for steps nobody can see
    const isVisible = ({x, y}: Point) =>
        x > -size / 2 && x < width + size / 2 && y > -size / 2 && y < height + size / 2
    const seen = prints.map(isVisible)
    const visible = prints.slice(Math.max(seen.indexOf(true), 0), seen.lastIndexOf(true) + 1)

    // Some wandering cats stray along the edge, outside the screen: send another one instead
    const isWorthWatching = visible.length >= MIN_PRINTS
        && visible.filter(isVisible).length >= visible.length * MIN_VISIBLE
    if (!isWorthWatching) return createWalk(id, width, height)

    return {id, size, stepMs: random(STEP_MS), prints: visible}
}
