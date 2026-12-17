import { moonMonthIcs } from "../../../../../../../modules/lunar/logic/ics.ts";

export function GET(): Response {
  const now = new Date();
  const body = moonMonthIcs(now.getFullYear(), now.getMonth());
  return new Response(body, {
    status: 200,
    headers: {
      "Content-Type": "text/calendar; charset=utf-8",
      "Content-Disposition": 'attachment; filename="moon-calendar.ics"',
    },
  });
}
