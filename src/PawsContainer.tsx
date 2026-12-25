import {useEffect, useReducer} from "react";
import Paw from "./Paw";
import {createWalk, VISIBLE_PAWS, Walk} from "./walk";

/** From the newest print to the oldest; the last one is fading out */
const OPACITY = [1, 0.8, 0.55, 0.3, 0]

interface State {
    walk: Walk;
    step: number;
}

const startWalk = (id: number): State => ({walk: createWalk(id, window.innerWidth, window.innerHeight), step: 0})

const reducer = ({walk, step}: State): State =>
    step >= walk.prints.length + VISIBLE_PAWS ? startWalk(walk.id + 1) : {walk, step: step + 1}

export default function PawsContainer() {
    const [{walk, step}, nextStep] = useReducer(reducer, 0, startWalk)

    useEffect(() => {
        const id = setInterval(nextStep, walk.stepMs)
        return () => clearInterval(id)
    }, [walk]);

    return <>
        {walk.prints.map((print, i) => {
            const age = step - i
            return age >= 0 && age < OPACITY.length && <Paw
                key={`${walk.id}-${i}`}
                x={print.x}
                y={print.y}
                angle={print.heading * 180 / Math.PI + 90}
                size={walk.size}
                opacity={OPACITY[age]}
                fadeMs={walk.stepMs}
            />
        })}
    </>
}
