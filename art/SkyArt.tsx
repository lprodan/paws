import {ReactNode} from "react";
import {CLOUD_PADDING, FLOOR_PICTURE_TOP, FLYING_CLOUDS, MOON_PICTURE} from "../src/clouds";
import {CLOUD_FLOOR, FLOOR_TOP, Puff, SHAPES} from "./cloudShapes";
import {HEIGHT, LIGHT_X, LIGHT_Y, WIDTH} from "../src/skyShapes";

/** Colours of a puff: lit top, middle, shaded bottom */
type Tone = [light: string, middle: string, shade: string]

interface Look {
    /** From the top of the sky to the horizon */
    sky: string[];
    flying: Tone;
    /** Bottom clouds, from the farthest to the nearest */
    floor: [Tone, Tone, Tone];
}

const LOOK: Record<'day' | 'night', Look> = {
    day: {
        sky: ['#9db8dc', '#b9cbe6', '#dcdcea', '#f8e2d8', '#f6d3d3'],
        flying: ['#fffaf5', '#fbe8e4', '#dcc6dc'],
        floor: [
            ['#fdeeee', '#f1d9e2', '#cdbada'],
            ['#fff4ee', '#f8e0e0', '#dcc2d8'],
            ['#fffaf4', '#fdeae2', '#e8ccd8'],
        ],
    },
    night: {
        sky: ['#a18da6', '#5d5c7f', '#463c6a'],
        flying: ['#8c87b4', '#6d6796', '#524c7b'],
        floor: [
            ['#8580b0', '#6b6598', '#514b7c'],
            ['#7a74a6', '#5f598c', '#474170'],
            ['#6e689b', '#544e80', '#3d3764'],
        ],
    },
}


/** Sunbeams of uneven width, length and strength: direction and width in degrees, length, opacity */
const RAYS = [
    [-158, 5, 760, 0.5], [-149, 13, 1000, 0.75], [-131, 4, 640, 0.35], [-118, 9, 900, 0.6], [-101, 3, 560, 0.3],
    [-84, 15, 820, 0.55], [-61, 6, 1050, 0.8], [-50, 3, 700, 0.35], [-33, 11, 940, 0.6], [-14, 5, 720, 0.4],
    [8, 14, 980, 0.5], [31, 5, 760, 0.6], [44, 9, 900, 0.4], [70, 6, 620, 0.3],
    [112, 8, 700, 0.35], [133, 12, 960, 0.55], [152, 4, 740, 0.4], [170, 10, 1020, 0.6], [187, 4, 640, 0.3],
].map(([angle, width, length, opacity]) => {
    const point = (degrees: number) => {
        const radians = degrees * Math.PI / 180
        return `${(LIGHT_X + Math.cos(radians) * length).toFixed(1)} ${(LIGHT_Y + Math.sin(radians) * length).toFixed(1)}`
    }
    return {path: `M${LIGHT_X} ${LIGHT_Y}L${point(angle - width / 2)}L${point(angle + width / 2)}Z`, length, opacity}
})

function Picture({name, x = 0, y = 0, width, height, children}: { name: string; x?: number; y?: number; width: number; height: number; children: ReactNode }) {
    return <svg data-name={name} width={Math.round(width)} height={Math.round(height)} viewBox={`${x} ${y} ${width} ${height}`}>{children}</svg>
}

/** Lit from above, in soft shade below */
function PuffGradient({id, tone: [light, middle, shade]}: { id: string; tone: Tone }) {
    return <linearGradient id={id} x1=".56" y1="0" x2=".44" y2="1">
        <stop stopColor={light} offset=".08" />
        <stop stopColor={middle} offset=".5" />
        <stop stopColor={shade} offset="1" />
    </linearGradient>
}

/** Blurs outlines, so that puffs melt into each other */
const Fluff = ({id, amount}: { id: string; amount: number }) =>
    <filter id={id} x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation={amount} /></filter>

const Puffs = ({puffs, fill}: { puffs: readonly Puff[]; fill: string }) =>
    <g fill={`url(#${fill})`}>{puffs.map(([x, y, r], i) => <circle key={i} cx={x.toFixed(1)} cy={y.toFixed(1)} r={r.toFixed(1)} />)}</g>

const MOON_RADIUS = 100

/** Uses the gradients and filters defined in the night sky */
const Moon = () => <>
    <circle cx={LIGHT_X} cy={LIGHT_Y} r="300" fill="url(#moon-halo)" />
    <circle cx={LIGHT_X} cy={LIGHT_Y} r={MOON_RADIUS} fill="url(#moon)" filter="url(#moon-edge)" />
</>

/** Every picture of the sky, one below the other. scripts/render-sky.mjs saves them to src/sky */
export default function SkyArt({time}: { time: 'day' | 'night' }) {
    const {sky, flying, floor} = LOOK[time]
    const floorTone = (row: number) => Math.min(floor.length - 1, Math.floor(row / CLOUD_FLOOR.length * floor.length))

    return <>
            <Picture name={`${time}-back`} width={WIDTH} height={HEIGHT}>
                <linearGradient id={`${time}-sky`} x1="700" x2="1150" y1="0" y2="1100" gradientUnits="userSpaceOnUse">
                    {sky.map((color, i) => <stop key={color} stopColor={color} offset={i / (sky.length - 1)} />)}
                </linearGradient>
                <rect width={WIDTH} height={HEIGHT} fill={`url(#${time}-sky)`} />
                {time === 'day' && <>
                    <Fluff id="ray-blur" amount={16} />
                    <radialGradient id="halo">
                        <stop stopColor="#fff8ea" stopOpacity=".55" offset=".15" />
                        <stop stopColor="#fff8ea" stopOpacity=".16" offset=".55" />
                        <stop stopColor="#fff8ea" stopOpacity="0" offset="1" />
                    </radialGradient>
                    <circle cx={LIGHT_X} cy={LIGHT_Y} r="620" fill="url(#halo)" />
                    {/* Every beam fades out before its own end, so none of them has a visible tip */}
                    <g filter="url(#ray-blur)">
                        {RAYS.map(({path, length, opacity}, i) => <g key={i} opacity={opacity}>
                            <radialGradient id={`ray-${i}`} cx={LIGHT_X} cy={LIGHT_Y} r={length} gradientUnits="userSpaceOnUse">
                                <stop stopColor="#fffaf0" stopOpacity=".3" offset=".12" />
                                <stop stopColor="#fffaf0" stopOpacity=".12" offset=".5" />
                                <stop stopColor="#fffaf0" stopOpacity="0" offset=".95" />
                            </radialGradient>
                            <path d={path} fill={`url(#ray-${i})`} />
                        </g>)}
                    </g>
                    <radialGradient id="sun">
                        <stop stopColor="#fff2cf" offset=".6" />
                        <stop stopColor="#fff2cf" stopOpacity="0" offset="1" />
                    </radialGradient>
                    <circle cx={LIGHT_X} cy={LIGHT_Y} r="135" fill="url(#sun)" />
                </>}
                {time === 'night' && <>
                <radialGradient id="moon-halo">
                    <stop stopColor="#efe6d2" stopOpacity=".42" offset=".3" />
                    <stop stopColor="#d9d0d6" stopOpacity=".14" offset=".6" />
                    <stop stopColor="#d9d0d6" stopOpacity="0" offset="1" />
                </radialGradient>
                <radialGradient id="moon" fx=".42" fy=".4">
                    <stop stopColor="#d8cfbd" offset="0" />
                    <stop stopColor="#cbc2b2" offset=".7" />
                    <stop stopColor="#b5aca2" offset="1" />
                </radialGradient>
                <Fluff id="moon-edge" amount={1.5} />
                <Moon />
                </>}
            </Picture>
            {FLYING_CLOUDS.map((cloud, i) => <Picture
                key={cloud.shape}
                name={`${time}-${cloud.shape}`}
                x={-CLOUD_PADDING}
                y={-CLOUD_PADDING}
                width={cloud.width + 2 * CLOUD_PADDING}
                height={cloud.height + 2 * CLOUD_PADDING}
            >
                {/* One gradient over the whole cloud, so no separate circles show inside it */}
                <linearGradient id={`${time}-flying-${i}`} x1="0" x2="0" y1="20" y2={cloud.height} gradientUnits="userSpaceOnUse">
                    <stop stopColor={flying[0]} offset=".1" />
                    <stop stopColor={flying[1]} offset=".55" />
                    <stop stopColor={flying[2]} offset="1" />
                </linearGradient>
                <radialGradient id={`${time}-glow-${i}`}>
                    <stop stopColor={flying[0]} stopOpacity=".75" offset="0" />
                    <stop stopColor={flying[0]} stopOpacity="0" offset="1" />
                </radialGradient>
                <Fluff id={`${time}-fluff-${i}`} amount={6} />
                <g opacity={cloud.opacity} filter={`url(#${time}-fluff-${i})`}>
                    <Puffs puffs={SHAPES[cloud.shape].puffs} fill={`${time}-flying-${i}`} />
                    <Puffs puffs={SHAPES[cloud.shape].glows} fill={`${time}-glow-${i}`} />
                </g>
            </Picture>)}
            {/* The moon shines through the clouds in front of it and lights them up */}
            {time === 'night' && <Picture name="night-moon" x={LIGHT_X - MOON_PICTURE / 2} y={LIGHT_Y - MOON_PICTURE / 2} width={MOON_PICTURE} height={MOON_PICTURE}>
                <g opacity=".6"><Moon /></g>
            </Picture>}
            <Picture name={`${time}-floor`} y={FLOOR_PICTURE_TOP} width={WIDTH} height={HEIGHT - FLOOR_PICTURE_TOP}>
                {floor.map((tone, i) => <PuffGradient key={i} id={`${time}-floor-${i}`} tone={tone} />)}
                <Fluff id={`${time}-fluff`} amount={8} />
                <g filter={`url(#${time}-fluff)`}>
                    <rect x="-50" y={FLOOR_TOP + 20} width={WIDTH + 100} height={HEIGHT} fill={floor[0][2]} />
                    {CLOUD_FLOOR.map((row, i) => <Puffs key={i} puffs={row} fill={`${time}-floor-${floorTone(i)}`} />)}
                </g>
            </Picture>
    </>
}
