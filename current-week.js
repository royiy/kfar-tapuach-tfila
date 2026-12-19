/* בחירת השבת המוצגת בדפים, לפי השעון ולא לפי מתי ש-GitHub עדכן את data.json.
   השבת המוצגת היא השבת הקרובה, ובשבת עצמה מ-18:00 (שעון ישראל) – השבת שאחריה.
   אותו כלל כמו .github/scripts/advance_week.py, שממשיך לעדכן את data.json כגיבוי.
   הזמנים נטענים מ-weeks/YYYY-MM-DD.json; אם אין קובץ לשבת הזו – מ-data.json. */
const CurrentWeek = (() => {
    const TIME_ZONE = 'Asia/Jerusalem';
    const SWITCH_HOUR = 18;

    // תאריך השבת (YYYY-MM-DD) שמוצגת ברגע nowMs
    function targetShabbat(nowMs = Date.now()) {
        const parts = {};
        new Intl.DateTimeFormat('en-US', {
            timeZone: TIME_ZONE, year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', hourCycle: 'h23'
        }).formatToParts(new Date(nowMs)).forEach(p => parts[p.type] = p.value);
        const d = new Date(Date.UTC(+parts.year, +parts.month - 1, +parts.day));
        let days = (6 - d.getUTCDay() + 7) % 7;
        if (days === 0 && +parts.hour >= SWITCH_HOUR) days = 7;
        d.setUTCDate(d.getUTCDate() + days);
        return d.toISOString().slice(0, 10);
    }

    async function fetchFresh(path) {
        try {
            const r = await fetch(path + '?v=' + Date.now(), { cache: 'no-store' });
            return r.ok ? r : null;
        } catch (e) {
            console.error('Error loading ' + path + ':', e);
            return null;
        }
    }

    // טוען את זמני השבת המוצגת. מחזיר { data, response, shabbat }
    async function load(nowMs = Date.now()) {
        const shabbat = targetShabbat(nowMs);
        const response = await fetchFresh('./weeks/' + shabbat + '.json') || await fetchFresh('./data.json');
        if (!response) throw new Error('No data for Shabbat ' + shabbat);
        return { data: await response.json(), response, shabbat };
    }

    // קורא ל-reload ברגע שהשבת המוצגת מתחלפת (בדיקה כל 20 שניות)
    function onChange(reload, nowFn = Date.now) {
        let shown = targetShabbat(nowFn());
        setInterval(() => {
            const now = targetShabbat(nowFn());
            if (now !== shown) {
                shown = now;
                reload();
            }
        }, 20000);
    }

    return { targetShabbat, load, onChange };
})();
