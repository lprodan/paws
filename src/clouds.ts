import {HEIGHT, WIDTH} from "./skyShapes";

/** A soft ball: centre x, centre y, radius. Clouds are heaps of these, the last ones in front */
export type Puff = readonly [x: number, y: number, r: number];

export interface FlyingCloud {
    puffs: readonly Puff[];
    glows: readonly Puff[];
    width: number;
    height: number;
    y: number;
    scale: number;
    opacity: number;
    /** One trip across the sky */
    seconds: number;
    /** How much of the trip is already done when the page opens, 0 to 1 */
    progress: number;
}

/** `puffs` make one solid outline; `glows` are faint light spots inside it */
/** Two uneven domes on a wide base */
const WIDE = {
    width: 440,
    height: 200,
    puffs: [
        [160, 88, 68], [272, 104, 56], [218, 112, 56], [92, 122, 48], [336, 132, 44],
        [46, 150, 34], [386, 154, 30], [18, 168, 17], [418, 170, 15],
        [120, 146, 42], [180, 142, 46], [240, 142, 46], [300, 148, 40], [76, 158, 30], [356, 160, 28],
    ],
    glows: [[158, 78, 78], [276, 100, 64], [84, 122, 54], [342, 134, 48]],
} as const

/** One tall dome with a lower shoulder */
const ROUND = {
    width: 330,
    height: 196,
    puffs: [
        [178, 86, 64], [110, 108, 52], [238, 122, 46], [64, 140, 38], [280, 150, 32],
        [28, 162, 22], [310, 168, 16],
        [96, 150, 36], [146, 142, 44], [200, 144, 42], [248, 156, 30],
    ],
    glows: [[180, 78, 74], [104, 104, 58], [242, 122, 50]],
} as const

/** Low and stretched out by the wind */
const LONG = {
    width: 620,
    height: 150,
    puffs: [
        [250, 74, 48], [320, 66, 42], [186, 92, 40], [384, 84, 40], [128, 106, 32], [446, 98, 34],
        [80, 118, 24], [502, 110, 26], [40, 126, 16], [548, 120, 18], [586, 126, 12], [14, 130, 9],
        [220, 106, 36], [290, 104, 38], [356, 108, 34], [420, 114, 28], [160, 114, 28], [110, 122, 20], [476, 120, 20],
    ],
    glows: [[270, 66, 60], [380, 82, 48], [184, 92, 46], [456, 100, 38]],
} as const

/** A towering heap */
const TOWER = {
    width: 380,
    height: 290,
    puffs: [
        [206, 72, 54], [160, 118, 58], [248, 126, 56], [112, 172, 52], [288, 180, 50], [200, 170, 66],
        [64, 220, 40], [330, 226, 36], [28, 246, 24], [360, 250, 18],
        [120, 226, 46], [180, 232, 48], [240, 232, 46], [292, 238, 36], [80, 248, 28],
    ],
    glows: [[208, 64, 62], [154, 116, 60], [256, 126, 56], [102, 172, 52], [296, 182, 48]],
} as const

/** A big head on the left and a long tail */
const TAIL = {
    width: 540,
    height: 206,
    puffs: [
        [126, 92, 68], [196, 106, 56], [66, 132, 46], [262, 128, 44], [322, 144, 34], [376, 154, 27],
        [424, 162, 20], [466, 168, 14], [502, 172, 9], [28, 162, 26],
        [100, 152, 42], [156, 150, 46], [216, 156, 38], [276, 162, 30], [336, 168, 20],
    ],
    glows: [[124, 82, 78], [204, 104, 60], [62, 132, 48], [272, 130, 44]],
} as const

/** Two humps with a dip between them */
const TWIN = {
    width: 460,
    height: 200,
    puffs: [
        [122, 96, 58], [82, 124, 44], [168, 122, 42], [332, 84, 60], [286, 116, 46], [382, 118, 44],
        [226, 142, 36], [40, 152, 30], [426, 150, 28], [14, 170, 13],
        [104, 154, 38], [166, 156, 36], [226, 162, 32], [288, 154, 40], [350, 154, 40], [400, 166, 26],
    ],
    glows: [[122, 88, 66], [334, 76, 70], [384, 118, 46], [76, 124, 44]],
} as const

/** From the farthest to the nearest: nearer clouds are bigger, faster and less see-through */
export const FLYING_CLOUDS: FlyingCloud[] = [
    {...LONG, y: 170, scale: 0.95, opacity: 0.6, seconds: 210, progress: 0.36},
    {...ROUND, y: 270, scale: 1.15, opacity: 0.65, seconds: 195, progress: 0.86},
    {...TWIN, y: 400, scale: 1.3, opacity: 0.65, seconds: 180, progress: 0.14},
    {...TOWER, y: 330, scale: 1.35, opacity: 0.7, seconds: 165, progress: 0.62},
    {...TAIL, y: 560, scale: 1.6, opacity: 0.75, seconds: 150, progress: 0.34},
    {...WIDE, y: 590, scale: 1.85, opacity: 0.8, seconds: 135, progress: 0.68},
]

/** Small repeatable random generator, so the clouds look the same on every visit */
function createRandom(seed: number) {
    return (min: number, max: number) => {
        seed = (seed * 16807) % 2147483647
        return min + (seed / 2147483647) * (max - min)
    }
}

/** Rows of puffs along the bottom, from the farthest to the nearest: lower, bigger and lighter */
function createCloudFloor(): Puff[][] {
    const random = createRandom(20171226)
    const rows: Puff[][] = []
    for (let y = 930, r = 78; y - r < HEIGHT; y += r * 0.72, r *= 1.16) {
        const step = r * 1.15
        const row: Puff[] = []
        for (let x = random(-step, 0); x < WIDTH + r; x += step * random(0.75, 1.25)) {
            row.push([x, y + random(-0.35, 0.35) * r, r * random(0.62, 1.25)])
        }
        // Mix the order, so that neighbours do not overlap like roof tiles
        rows.push(row.map((puff) => ({puff, key: random(0, 1)})).sort((a, b) => a.key - b.key).map(({puff}) => puff))
    }
    return rows
}

export const FLOOR_TOP = 930
export const CLOUD_FLOOR = createCloudFloor()
