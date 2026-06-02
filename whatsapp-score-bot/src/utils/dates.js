function formatYmd(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}${month}${day}`;
}

function addDays(days) {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return formatYmd(date);
}

export function todayYmd() {
  return addDays(0);
}

export function yesterdayYmd() {
  return addDays(-1);
}

export function twoDaysAgoYmd() {
  return addDays(-2);
}

export function tomorrowYmd() {
  return addDays(1);
}
