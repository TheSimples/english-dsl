export const load = (key, fallback) => { try { return JSON.parse(localStorage.getItem('ldsl:' + key)) ?? fallback; } catch { return fallback; } };
export const save = (key, value) => { try { localStorage.setItem('ldsl:' + key, JSON.stringify(value)); return true; } catch { alert('Не вдалося зберегти: сховище браузера недоступне'); return false; } };
