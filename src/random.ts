/** Small repeatable random generator, so the sky looks the same on every visit */
export function createRandom(seed: number) {
    return (min: number, max: number) => {
        seed = (seed * 16807) % 2147483647
        return min + (seed / 2147483647) * (max - min)
    }
}
