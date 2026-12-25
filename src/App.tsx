import {useEffect, useState} from 'react';
import './App.css';
import Duration from "./Duration";
import ThemeChangeIcon from "./ThemeChangeIcon";
import PawsContainer from "./PawsContainer";
import dayjs from "dayjs";
import {getElapsed} from "./elapsed";

const marDay = dayjs('2019-03-28 11:00:00')
const relDay = dayjs('2017-12-26 23:00:00')
const convDay = dayjs('2017-12-15 10:27:44')

function App() {
    const [now, setNow] = useState(() => dayjs())
    const [themeChanger, setThemeChanger] = useState(false)

    useEffect(() => {
        const id = setInterval(() => setNow(dayjs()), 1000)
        return () => clearInterval(id)
    }, [])

    const changeBG = () => {
        setThemeChanger(!themeChanger)
    }

    return <div className={themeChanger ? "dark" : "light"}>
        <PawsContainer />
        <div className="container">
            <div className='btn-container'>
                <ThemeChangeIcon onClick={changeBG} />
            </div>
            <div className='dates'>
                <Duration title="We know each other for:" value={getElapsed(convDay, now)} />
                <Duration title="We are in relationship for:" value={getElapsed(relDay, now)} />
                <Duration title="We are married for:" value={getElapsed(marDay, now)} />
            </div>
        </div>
    </div>
}

export default App;
