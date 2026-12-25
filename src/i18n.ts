import type {EventId} from "./anniversary";
import type {Elapsed} from "./elapsed";
import {load, save} from "./storage";

export type Lang = 'en' | 'uk'

type Unit = keyof Elapsed

/** Forms for 1, 2–4 and 5+; English uses only the first and the last */
type Forms = [one: string, few: string, many: string]

const plurals = new Intl.PluralRules('uk')

const enUnit = (n: number, unit: Unit) => n === 1 ? unit.slice(0, -1) : unit

const ukForm = (n: number, [one, few, many]: Forms) =>
    ({one, few} as Record<string, string>)[plurals.select(n)] ?? many

const UK_UNITS: Record<Unit, Forms> = {
    years: ['рік', 'роки', 'років'],
    months: ['місяць', 'місяці', 'місяців'],
    days: ['день', 'дні', 'днів'],
    hours: ['година', 'години', 'годин'],
    minutes: ['хвилина', 'хвилини', 'хвилин'],
    seconds: ['секунда', 'секунди', 'секунд'],
}

/** "1 година" becomes "через 1 годину" */
const ukUnitLeft = (n: number, unit: Unit) => ukForm(n, UK_UNITS[unit]).replace(/а$/, 'у')

interface EventTexts {
    /** Heading of the counter */
    title: string;
    /** Reads after a number of years: "9 years together" */
    label: string;
    /** Goes before the date in the footer */
    dateLabel: string;
    calendarTitle: string;
    shortTitle: string;
}

export interface Texts {
    pageTitle: string;
    events: Record<EventId, EventTexts>;
    unit: (n: number, unit: Unit) => string;
    unitLeft: (n: number, unit: Unit) => string;
    nextAnniversary: string;
    timeLeft: string;
    congrats: string;
    addToCalendar: string;
    calendarFile: string;
    dateFormat: string;
    madeWithLove: string;
    hearts: string;
    paws: string;
    language: string;
}

export const TEXTS: Record<Lang, Texts> = {
    en: {
        pageTitle: 'Together',
        events: {
            met: {title: 'We have known each other for:', label: 'since we met', dateLabel: 'Met', calendarTitle: 'Anniversary: the day we met 🐾', shortTitle: 'met 🐾'},
            together: {title: 'We have been in a relationship for:', label: 'together', dateLabel: 'Together', calendarTitle: 'Anniversary: together ❤️', shortTitle: 'together ❤️'},
            married: {title: 'We have been married for:', label: 'of marriage', dateLabel: 'Married', calendarTitle: 'Wedding anniversary 💍', shortTitle: 'wedding 💍'},
        },
        unit: enUnit,
        unitLeft: enUnit,
        nextAnniversary: 'Next anniversary:',
        timeLeft: 'in',
        congrats: 'Happy anniversary!',
        addToCalendar: 'Add to calendar',
        calendarFile: 'anniversaries.ics',
        dateFormat: 'D MMM YYYY',
        madeWithLove: 'Made with love',
        hearts: 'Falling hearts',
        paws: 'Walking paws',
        language: 'Language',
    },
    uk: {
        pageTitle: 'Разом',
        events: {
            met: {title: 'Ми знайомі вже:', label: 'знайомства', dateLabel: 'Знайомство', calendarTitle: 'Річниця знайомства 🐾', shortTitle: 'знайомство 🐾'},
            together: {title: 'Ми разом уже:', label: 'разом', dateLabel: 'Разом', calendarTitle: 'Річниця: ми разом ❤️', shortTitle: 'разом ❤️'},
            married: {title: 'Ми одружені вже:', label: 'шлюбу', dateLabel: 'Весілля', calendarTitle: 'Річниця весілля 💍', shortTitle: 'весілля 💍'},
        },
        unit: (n, unit) => ukForm(n, UK_UNITS[unit]),
        unitLeft: ukUnitLeft,
        nextAnniversary: 'Наступна річниця:',
        timeLeft: 'через',
        congrats: 'З річницею!',
        addToCalendar: 'Додати в календар',
        calendarFile: 'anniversaries-uk.ics',
        dateFormat: 'DD.MM.YYYY',
        madeWithLove: 'Зроблено з любов’ю',
        hearts: 'Сердечка, що падають',
        paws: 'Лапки, що ходять',
        language: 'Мова',
    },
}

/** "9 years together" */
export const anniversaryText = (t: Texts, {id, years}: { id: EventId; years: number }) =>
    `${years} ${t.unit(years, 'years')} ${t.events[id].label}`

const KEY = 'paws-lang'

/** The saved choice; otherwise Ukrainian on devices set to Ukrainian */
export const getInitialLang = (): Lang =>
    load(KEY, ['en', 'uk']) ?? (navigator.language.toLowerCase().startsWith('uk') ? 'uk' : 'en')

export const saveLang = (lang: Lang) => save(KEY, lang)
