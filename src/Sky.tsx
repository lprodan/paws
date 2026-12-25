import './Sky.css'
import {CSSProperties, ReactNode} from "react";
import {CLOUD_FLOOR, FLOOR_TOP, FLYING_CLOUDS, FlyingCloud, Puff} from "./clouds";
import {HEIGHT, STAR, WIDTH} from "./skyShapes";
import {ALL_STARS} from "./stars";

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

/** Centre of the sun and the moon */
const LIGHT_X = 1085
const LIGHT_Y = 432.72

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

/** Clouds fly from beyond the left edge to beyond the right one */
const cloudStyle = ({width, scale, seconds, progress}: FlyingCloud) => ({
    '--from': `${-width * scale / WIDTH * 100}%`,
    animationDuration: `${seconds}s`,
    animationDelay: `${-progress * seconds}s`,
}) as CSSProperties

const starStyles = ALL_STARS.map(({x, y, size}): CSSProperties => {
    const seconds = 1.6 + Math.random() * 3
    return {
        left: `${x / WIDTH * 100}%`,
        top: `${y / HEIGHT * 100}%`,
        width: `${size / WIDTH * 100}%`,
        animationDuration: `${seconds}s`,
        animationDelay: `${-Math.random() * seconds * 2}s`,
    }
})

function Layer({className = '', style, children}: { className?: string; style?: CSSProperties; children: ReactNode }) {
    return <svg className={`layer ${className}`} style={style} viewBox={`0 0 ${WIDTH} ${HEIGHT}`}>{children}</svg>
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

export default function Sky({time}: { time: 'day' | 'night' }) {
    const {sky, flying, floor} = LOOK[time]
    const floorTone = (row: number) => Math.min(floor.length - 1, Math.floor(row / CLOUD_FLOOR.length * floor.length))

    return <div className={`sky sky-${time}`} aria-hidden="true">
        <div className="scene">
            <Layer>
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
            </Layer>
            {time === 'night' && starStyles.map((style, i) =>
                <svg key={i} className="star" style={style} viewBox="2332.9 -605.2 94.1 94.1">
                    <path d={STAR} />
                </svg>)}
            {time === 'night' && <Layer>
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
            </Layer>}
            {FLYING_CLOUDS.map((cloud, i) => <Layer key={i} className="cloud" style={cloudStyle(cloud)}>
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
                <g transform={`translate(0 ${cloud.y}) scale(${cloud.scale})`} opacity={cloud.opacity} filter={`url(#${time}-fluff-${i})`}>
                    <Puffs puffs={cloud.puffs} fill={`${time}-flying-${i}`} />
                    <Puffs puffs={cloud.glows} fill={`${time}-glow-${i}`} />
                </g>
            </Layer>)}
            {/* The moon shines through the clouds in front of it and lights them up */}
            {time === 'night' && <Layer><g opacity=".6"><Moon /></g></Layer>}
            <Layer>
                {floor.map((tone, i) => <PuffGradient key={i} id={`${time}-floor-${i}`} tone={tone} />)}
                <Fluff id={`${time}-fluff`} amount={8} />
                <g filter={`url(#${time}-fluff)`}>
                    <rect x="-50" y={FLOOR_TOP + 20} width={WIDTH + 100} height={HEIGHT} fill={floor[0][2]} />
                    {CLOUD_FLOOR.map((row, i) => <Puffs key={i} puffs={row} fill={`${time}-floor-${floorTone(i)}`} />)}
                </g>
            </Layer>
        </div>
    </div>
}
