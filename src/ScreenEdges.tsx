import './ScreenEdges.css'
import {useEffect} from "react";
import {Theme} from "./theme";

/** Average colours of the sky pictures along the top and the bottom of a phone screen */
const EDGES: Record<Theme, { top: string; bottom: string }> = {
    light: {top: '#afc4e1', bottom: '#feefe8'},
    dark: {top: '#95849f', bottom: '#5c5688'},
}

/**
 * Makes the browser bars on phones continue the sky. Safari takes their colours from fixed elements
 * touching the edges of the screen, other browsers and older versions from the theme colour.
 */
export default function ScreenEdges({theme}: { theme: Theme }) {
    const {top, bottom} = EDGES[theme]

    useEffect(() => {
        document.body.style.backgroundColor = top
        let meta = document.querySelector<HTMLMetaElement>('meta[name=theme-color]')
        if (!meta) {
            meta = document.createElement('meta')
            meta.name = 'theme-color'
            document.head.append(meta)
        }
        meta.content = top
    }, [top])

    // New elements for every theme: Safari does not always notice a changed colour
    return <>
        <div key={`${theme}-top`} className="edge edge-top" style={{backgroundColor: top}} aria-hidden="true" />
        <div key={`${theme}-bottom`} className="edge edge-bottom" style={{backgroundColor: bottom}} aria-hidden="true" />
        {(['light', 'dark'] as const).map((name) =>
            <div key={name} className={name === theme ? 'edge-fade on' : 'edge-fade'} aria-hidden="true">
                <div style={{background: `linear-gradient(${EDGES[name].top}, transparent)`}} />
                <div style={{background: `linear-gradient(transparent, ${EDGES[name].bottom})`}} />
            </div>)}
    </>
}
