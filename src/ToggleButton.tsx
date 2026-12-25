import './ToggleButton.css'
import {HeartShape} from "./Heart";
import {PawShape} from "./Paw";

const ICONS = {
    paws: <svg viewBox="-25 -10 540 515" aria-hidden="true"><PawShape /></svg>,
    hearts: <svg viewBox="-1 0.5 26 24" aria-hidden="true"><HeartShape /></svg>,
}

interface Props {
    icon: keyof typeof ICONS;
    on: boolean;
    label: string;
    onClick: () => void;
}

/** A small icon in the corner: an outline when off, filled when on */
export default function ToggleButton({icon, on, label, onClick}: Props) {
    return <button type="button" className={`toggle ${icon}-button`} aria-label={label} title={label} aria-pressed={on} onClick={onClick}>
        {ICONS[icon]}
    </button>
}
