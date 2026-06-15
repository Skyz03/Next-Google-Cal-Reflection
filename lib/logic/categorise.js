import { db } from '@/lib/db/index.js'
import { events } from '@/lib/db/schema.js'
import { eq } from 'drizzle-orm'

const RULES = [
  {
    category: 'Health',
    pattern: /gym|workout|run|running|yoga|swim|cycling|crossfit|physio|physiotherapy|doctor|dentist|therapy|therapist|meditation|pilates|hiit|weights|relax|rest|nap|self.?care|spa|bath|unwind/i,
  },
  {
    category: 'Meeting',
    pattern: /standup|stand-up|retro|retrospective|sprint|1:1|one.on.one|sync|interview|all.?hands|town.?hall|check.?in|review|planning|kickoff|debrief|catch.?up/i,
  },
  {
    category: 'Learning',
    pattern: /course|lecture|tutorial|reading|study|learn|workshop|conference|seminar|webinar|training|class|lesson/i,
  },
  {
    category: 'Family',
    pattern: /family|kids|school|pickup|drop.?off|birthday|anniversary|parent|childcare|nursery/i,
  },
  {
    category: 'Social',
    pattern: /lunch|dinner|drinks|coffee|social|party|meet|catch up|date night|happy hour|brunch|shoot|hang.?out|boys|girls|chill|outing|mates|crew|pub|bar|game.?night|movie|cinema|trip/i,
  },
  {
    category: 'Admin',
    pattern: /admin|invoice|tax|accountant|bank|insurance|renewal|appointment|errands|groceries|cleaning/i,
  },
  {
    category: 'Work',
    pattern: /\bwork\b|deep.?work|focus|build|code|coding|write|writing|design|review|pr|deploy|debug|release|project|deadline|presentation|client|seo/i,
  },
]

export function categoriseEvent({ title, attendeeCount, calendarName }) {
  const text = `${title} ${calendarName}`.trim()

  for (const rule of RULES) {
    if (rule.pattern.test(text)) return rule.category
  }

  if (attendeeCount >= 2) return 'Meeting'

  return 'Other'
}

export async function recategoriseAllEvents(userId) {
  const rows = await db
    .select({ id: events.id, title: events.title, attendeeCount: events.attendeeCount, calendarName: events.calendarName })
    .from(events)
    .where(eq(events.userId, userId))

  for (const row of rows) {
    const category = categoriseEvent({
      title: row.title,
      attendeeCount: row.attendeeCount ?? 0,
      calendarName: row.calendarName ?? '',
    })
    await db.update(events).set({ category }).where(eq(events.id, row.id))
  }
}
