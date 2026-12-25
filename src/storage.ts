/** Choices remembered in this browser; without storage the page still works, it just forgets them */
export function load<T extends string>(key: string, allowed: readonly T[]): T | undefined {
    try {
        const saved = localStorage.getItem(key)
        return allowed.find((value) => value === saved)
    } catch {
        // Storage can be blocked by the browser
        return undefined
    }
}

export function save(key: string, value: string) {
    try {
        localStorage.setItem(key, value)
    } catch {
        // Nothing to do: the choice lasts until the page is closed
    }
}
