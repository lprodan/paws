import dayjs from 'dayjs';

// While developing, ?date=2026-12-26T22:59:50 starts the clock at that moment
const fakeStart = import.meta.env.DEV ? new URLSearchParams(location.search).get('date') : null
const offset = fakeStart ? dayjs(fakeStart).diff(dayjs()) : 0

export const getNow = () => dayjs().add(offset, 'millisecond')
