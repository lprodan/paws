import {useSyncExternalStore} from "react";

const query = window.matchMedia('(prefers-reduced-motion: reduce)')

const subscribe = (onChange: () => void) => {
    query.addEventListener('change', onChange)
    return () => query.removeEventListener('change', onChange)
}

/** True when the device asks for less movement on screen */
export const useReducedMotion = () => useSyncExternalStore(subscribe, () => query.matches)
