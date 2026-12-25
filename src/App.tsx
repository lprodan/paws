import {useEffect, useState} from 'react';
import './App.css';
import Celebration from "./Celebration";
import Countdown from "./Countdown";
import Duration from "./Duration";
import ThemeChangeIcon from "./ThemeChangeIcon";
import PawsContainer from "./PawsContainer";
import {EVENTS, getTodaysAnniversary} from "./anniversary";
import {getNow} from "./clock";
import {getElapsed} from "./elapsed";
import {getInitialTheme, saveTheme} from "./theme";

function App() {
    const [now, setNow] = useState(getNow)
    const [theme, setTheme] = useState(() => getInitialTheme(getNow().hour()))
    const today = getTodaysAnniversary(now)

    useEffect(() => {
        const id = setInterval(() => setNow(getNow()), 1000)
        return () => clearInterval(id)
    }, [])

    const changeBG = () => {
        const next = theme === 'dark' ? 'light' : 'dark'
        setTheme(next)
        saveTheme(next)
    }

    return <div className={theme}>
        {today && <Celebration />}
        <PawsContainer />
        <div className="container">
            <div className='btn-container'>
                <ThemeChangeIcon onClick={changeBG} />
            </div>
            <div className='dates'>
                {today && <p className="congrats">♥ Happy anniversary! {today.text} ♥</p>}
                {EVENTS.map(({start, title}) =>
                    <Duration key={title} title={title} value={getElapsed(start, now)} />)}
                <Countdown now={now} />
            </div>
        </div>
    </div>
}

export default App;
