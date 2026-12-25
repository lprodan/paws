import './LanguageSwitch.css'
import {Lang} from "./i18n";

const LANGS: { lang: Lang; short: string; name: string }[] = [
    {lang: 'en', short: 'EN', name: 'English'},
    {lang: 'uk', short: 'UA', name: 'Українська'},
]

interface Props {
    value: Lang;
    label: string;
    onChange: (lang: Lang) => void;
}

export default function LanguageSwitch({value, label, onChange}: Props) {
    return <div className="language" role="group" aria-label={label}>
        {LANGS.map(({lang, short, name}) =>
            <button key={lang} type="button" lang={lang} aria-label={name} aria-pressed={lang === value} onClick={() => onChange(lang)}>
                <span>{short}</span>
            </button>)}
    </div>
}
