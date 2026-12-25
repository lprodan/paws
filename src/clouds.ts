/** Sizes of the flying clouds; how they are drawn is in art/cloudShapes.ts */
export interface FlyingCloud {
    shape: 'long' | 'round' | 'twin' | 'tower' | 'tail' | 'wide';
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

/** Empty space around a cloud in its picture, for the soft edge */
export const CLOUD_PADDING = 20

/** Above this height the picture of the bottom clouds is empty */
export const FLOOR_PICTURE_TOP = 760

/** Side of the square picture with the moon that shines through the clouds */
export const MOON_PICTURE = 600

/** From the farthest to the nearest: nearer clouds are bigger, faster and less see-through */
export const FLYING_CLOUDS: FlyingCloud[] = [
    {shape: 'long', width: 620, height: 150, y: 170, scale: 0.95, opacity: 0.6, seconds: 210, progress: 0.36},
    {shape: 'round', width: 330, height: 196, y: 270, scale: 1.15, opacity: 0.65, seconds: 195, progress: 0.86},
    {shape: 'twin', width: 460, height: 200, y: 400, scale: 1.3, opacity: 0.65, seconds: 180, progress: 0.14},
    {shape: 'tower', width: 380, height: 290, y: 330, scale: 1.35, opacity: 0.7, seconds: 165, progress: 0.62},
    {shape: 'tail', width: 540, height: 206, y: 560, scale: 1.6, opacity: 0.75, seconds: 150, progress: 0.34},
    {shape: 'wide', width: 440, height: 200, y: 590, scale: 1.85, opacity: 0.8, seconds: 135, progress: 0.68},
]
