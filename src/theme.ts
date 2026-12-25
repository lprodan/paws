export type Theme = 'light' | 'dark'

const KEY = 'paws-theme'

/** The saved choice; otherwise dark in the evening or when the device prefers it */
export function getInitialTheme(hour: number): Theme {
    try {
        const saved = localStorage.getItem(KEY)
        if (saved === 'light' || saved === 'dark') return saved
    } catch {
        // Storage can be blocked by the browser
    }
    const isNight = hour >= 20 || hour < 7
    return isNight || window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

export function saveTheme(theme: Theme) {
    try {
        localStorage.setItem(KEY, theme)
    } catch {
        // The theme still works, it just will not be remembered
    }
}
