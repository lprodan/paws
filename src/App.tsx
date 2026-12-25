import {useEffect, useState} from 'react';
import './App.css';
import AddToCalendar from "./AddToCalendar";
import Celebration from "./Celebration";
import Countdown from "./Countdown";
import Duration from "./Duration";
import Footer from "./Footer";
import LanguageSwitch from "./LanguageSwitch";
import ScreenEdges from "./ScreenEdges";
import Sky from "./Sky";
import ThemeChangeIcon from "./ThemeChangeIcon";
import ToggleButton from "./ToggleButton";
import PawsContainer from "./PawsContainer";
import HeartBurst from "./HeartBurst";
import {EVENTS, getTodaysAnniversary, isAnniversaryMoment} from "./anniversary";
import {getNow} from "./clock";
import {getElapsed} from "./elapsed";
import {anniversaryText, getInitialLang, Lang, saveLang, TEXTS} from "./i18n";
import {load, save} from "./storage";
import {getInitialTheme, saveTheme} from "./theme";
import {useReducedMotion} from "./useReducedMotion";

const PAWS_KEY = 'paws-walking'

function App() {
    const [now, setNow] = useState(getNow)
    const [theme, setTheme] = useState(() => getInitialTheme(getNow().hour()))
    const [lang, setLang] = useState(getInitialLang)
    const t = TEXTS[lang]
    const reducedMotion = useReducedMotion()
    const today = getTodaysAnniversary(now)

    // Hearts fall by themselves on anniversaries; the button overrides that until the page is reloaded
    const heartsByDefault = Boolean(today) && !reducedMotion
    const [heartsChoice, setHeartsChoice] = useState<boolean | null>(null)
    const heartsOn = heartsChoice ?? heartsByDefault
    // Back to the default clears the choice, so the next anniversary still starts on its own
    const toggleHearts = () => setHeartsChoice(!heartsOn === heartsByDefault ? null : !heartsOn)

    // Paws walk unless the device asks for less motion; the button's choice is remembered
    const [pawsChoice, setPawsChoice] = useState(() => load(PAWS_KEY, ['on', 'off']))
    const pawsOn = pawsChoice ? pawsChoice === 'on' : !reducedMotion
    const togglePaws = () => {
        const next = pawsOn ? 'off' : 'on'
        setPawsChoice(next)
        save(PAWS_KEY, next)
    }

    useEffect(() => {
        const id = setInterval(() => setNow(getNow()), 1000)
        return () => clearInterval(id)
    }, [])

    useEffect(() => {
        document.documentElement.lang = lang
        document.title = t.pageTitle
    }, [lang, t])

    const changeLang = (next: Lang) => {
        setLang(next)
        saveLang(next)
    }

    const changeBG = () => {
        const next = theme === 'dark' ? 'light' : 'dark'
        setTheme(next)
        saveTheme(next)
    }

    return <div className={theme}>
        <Sky time="day" />
        <Sky time="night" />
        <ScreenEdges theme={theme} />
        <Celebration on={heartsOn} />
        <PawsContainer on={pawsOn} />
        {!reducedMotion && isAnniversaryMoment(now) && <HeartBurst />}
        <div className="container">
            <div className="top-bar">
                <div className='btn-container'>
                    <ThemeChangeIcon onClick={changeBG} />
                </div>
                <h1 className="family">Prodan’s family <span>Liubava & Vadimka</span></h1>
                <div className="controls">
                    <LanguageSwitch value={lang} label={t.language} onChange={changeLang} />
                    <div className="animations">
                        <ToggleButton icon="paws" on={pawsOn} label={t.paws} onClick={togglePaws} />
                        <ToggleButton icon="hearts" on={heartsOn} label={t.hearts} onClick={toggleHearts} />
                    </div>
                </div>
            </div>
            <div className='dates'>
                {today && <p className="congrats">♥ {t.congrats} {anniversaryText(t, today)} ♥</p>}
                {EVENTS.map(({id, start, icon}) =>
                    <Duration key={id} title={t.events[id].title} icon={icon} value={getElapsed(start, now)} t={t} />)}
                <Countdown now={now} t={t} />
                <AddToCalendar now={now} t={t} />
            </div>
            <Footer t={t} />
        </div>
    </div>
}

export default App;
