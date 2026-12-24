const months = "Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec".split(" ");

// The local file has month/day labels without a year, in mixed order.
export function priceSeries(prices) {
  const order = label => {
    const [month, day] = label.split(" ");
    return months.indexOf(month) * 31 + Number(day);
  };
  return Object.entries(prices)
    .filter(([, value]) => value != null && Number.isFinite(Number(value)))
    .map(([date, value]) => ({ date, value: Number(value) }))
    .sort((a, b) => order(a.date) - order(b.date));
}

export const rupees = value => "₹" + value.toLocaleString("en-IN");

export function localDate(date, options) {
  return date.toLocaleDateString("en-IN", { timeZone: "Asia/Kolkata", ...options });
}

// OpenWeather supplies 3-hourly points. Group tomorrow onward in Indian time.
export function forecastDays(list, now = Date.now()) {
  const offset = 5.5 * 60 * 60 * 1000;
  const day = 24 * 60 * 60 * 1000;
  const dayKey = ms => Math.floor((ms + offset) / day);
  const days = new Map();
  for (const item of list) {
    const ms = item.dt * 1000;
    const key = dayKey(ms);
    if (key <= dayKey(now) || !Number.isFinite(item.main?.temp)) continue;
    const date = new Date(ms);
    const noonDistance = Math.abs((ms + offset) % day - day / 2);
    const previous = days.get(key);
    const temp = Math.round(item.main.temp);
    days.set(key, {
      date: localDate(date, { weekday: "short" }),
      low: Math.min(previous?.low ?? temp, temp),
      high: Math.max(previous?.high ?? temp, temp),
      condition: previous?.noonDistance < noonDistance ? previous.condition : item.weather?.[0],
      noonDistance: Math.min(previous?.noonDistance ?? Infinity, noonDistance),
    });
  }
  return [...days.values()].slice(0, 5);
}
