import {useEffect, useReducer} from "react";
import Paw from "./Paw";
import {createWalk, PRINT_LIFE, Walk} from "./walk";

interface State {
    walk: Walk;
    step: number;
}

const startWalk = (id: number): State => ({walk: createWalk(id, window.innerWidth, window.innerHeight), step: -1})

const reducer = ({walk, step}: State): State =>
    step >= walk.prints.length + PRINT_LIFE ? startWalk(walk.id + 1) : {walk, step: step + 1}

/** When turned off the cat stops: the last prints melt away and no new ones appear */
export default function PawsContainer({on}: { on: boolean }) {
    const [{walk, step}, nextStep] = useReducer(reducer, 0, startWalk)

    useEffect(() => {
        if (!on) return
        const id = setInterval(nextStep, walk.stepMs)
        return () => clearInterval(id)
    }, [walk, on]);

    return <>
        {walk.prints.map((print, i) => {
            const age = step - i
            return age >= 0 && age < PRINT_LIFE && <Paw
                key={`${walk.id}-${i}`}
                x={print.x}
                y={print.y}
                angle={print.heading * 180 / Math.PI + 90}
                size={walk.size * print.scale}
                lifeMs={walk.stepMs * PRINT_LIFE}
            />
        })}
    </>
}
