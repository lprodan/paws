import {load, save} from "./storage";

export type Theme = 'light' | 'dark'

const KEY = 'paws-theme'

/** The saved choice; otherwise dark in the evening or when the device prefers it */
export function getInitialTheme(hour: number): Theme {
    const saved = load(KEY, ['light', 'dark'])
    if (saved) return saved
    const isNight = hour >= 20 || hour < 7
    return isNight || window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

export const saveTheme = (theme: Theme) => save(KEY, theme)
