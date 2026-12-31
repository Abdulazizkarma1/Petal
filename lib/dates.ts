export function localDay(date = new Date()) {
  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, "0"),
    String(date.getDate()).padStart(2, "0"),
  ].join("-");
}
export function dueInfo(due: string, now = new Date()) {
  const tomorrow = new Date(now);
  tomorrow.setDate(now.getDate() + 1);
  const day = localDay(now);
  const date = new Date(due + "T12:00:00");
  const formatted = date.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: now.getFullYear() === date.getFullYear() ? undefined : "numeric",
  });
  return {
    late: due < day,
    today: due === day,
    label:
      due < day
        ? "Overdue · " + formatted
        : due === day
          ? "Today"
          : due === localDay(tomorrow)
            ? "Tomorrow"
            : formatted,
  };
}
export function validDate(value: unknown) {
  if (
    typeof value !== "string" ||
    !/^\d{4}-\d{2}-\d{2}$/.test(value) ||
    value.startsWith("0000")
  )
    return false;
  const ms = Date.parse(value + "T00:00:00Z");
  return (
    Number.isFinite(ms) && new Date(ms).toISOString().slice(0, 10) === value
  );
}
