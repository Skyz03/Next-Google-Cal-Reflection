import { format } from 'date-fns'

export function detectPatterns(stats) {
  const patterns = []
  const { categoryBreakdown, totalHours, focusHours, meetingPct } = stats

  // Week intensity — only flag if notably light or heavy
  if (totalHours > 0 && totalHours < 8) {
    patterns.push(`Light week with only ${totalHours}h tracked — if it felt busier, some events may not be in your calendar.`)
  } else if (totalHours >= 35) {
    patterns.push(`Heavy week at ${totalHours}h tracked. Watch for burnout if this is becoming the norm.`)
  }

  // Meeting load — only mention if actually notable
  if (meetingPct > 50) {
    patterns.push(`${meetingPct}% of your time was in meetings — less than half the week was yours to direct.`)
  } else if (meetingPct > 30) {
    patterns.push(`Meetings took up ${meetingPct}% of your week. Batching them to 2–3 days could free up longer focus runs.`)
  }

  // Work/focus balance
  const workPct = totalHours > 0 ? Math.round(((categoryBreakdown['Work'] ?? 0) / totalHours) * 100) : 0
  if (focusHours >= 10) {
    patterns.push(`Strong focus week — ${focusHours}h of deep work (${workPct}% of your time).`)
  } else if (focusHours > 0 && focusHours < 5 && totalHours > 10) {
    patterns.push(`Only ${focusHours}h of focused work out of ${totalHours}h — most of your time went elsewhere.`)
  }

  // Balance check: all work with nothing personal
  const personalHours = (categoryBreakdown['Social'] ?? 0) + (categoryBreakdown['Family'] ?? 0)
  if (workPct > 65 && personalHours === 0 && totalHours > 8) {
    patterns.push(`Work made up ${workPct}% of your tracked time with no social or family events — a heads-up on balance.`)
  }

  // Positive health habit
  const healthH = categoryBreakdown['Health'] ?? 0
  if (healthH >= 3) {
    patterns.push(`${healthH}h on health this week — a strong habit worth protecting.`)
  } else if (healthH > 0) {
    patterns.push(`${healthH}h logged for health — good start, keep building the habit.`)
  }

  // Social time
  if (personalHours >= 3) {
    patterns.push(`${personalHours}h of social or family time — you kept connections in the picture.`)
  }

  // Learning
  const learnH = categoryBreakdown['Learning'] ?? 0
  if (learnH > 0) {
    patterns.push(`${learnH}h invested in learning this week.`)
  }

  return patterns.slice(0, 4)
}

export function buildRecommendations(stats) {
  const recs = []
  const { categoryBreakdown, focusHours, totalHours, meetingPct } = stats

  if (meetingPct > 40) {
    recs.push('Batch your meetings to 2–3 days so the rest of your week stays uninterrupted.')
  }

  if (!(categoryBreakdown['Health'] ?? 0)) {
    recs.push('No health activity this week — even a 20-min walk or a single gym session makes a noticeable difference.')
  }

  // Only flag low focus if total hours justify it and focus is genuinely low
  const focusPct = totalHours > 0 ? focusHours / totalHours : 0
  if (totalHours > 10 && focusPct < 0.25) {
    recs.push(`Focus time is ${Math.round(focusPct * 100)}% of your week. Try time-blocking 2h each morning before meetings or messages start.`)
  }

  if (!(categoryBreakdown['Learning'] ?? 0)) {
    recs.push('No learning time logged — 30 min a day for a book, article, or course adds up fast.')
  }

  const personalHours = (categoryBreakdown['Social'] ?? 0) + (categoryBreakdown['Family'] ?? 0)
  if (personalHours === 0 && totalHours > 8) {
    recs.push('No social or family time this week. Worth being intentional about next week — even one lunch or evening out helps.')
  }

  return recs.slice(0, 3)
}

export function buildSummary(stats, period, start, end) {
  const dateRange = period === 'weekly'
    ? `${format(start, 'MMM d')}–${format(end, 'MMM d')}`
    : format(start, 'MMMM yyyy')

  if (stats.totalHours === 0) {
    return `No calendar events tracked for ${dateRange}.`
  }

  const intensity = stats.totalHours < 10 ? 'Light' : stats.totalHours > 30 ? 'Heavy' : 'Solid'
  const topCat = Object.entries(stats.categoryBreakdown).sort((a, b) => b[1] - a[1])[0]

  const extras = []
  const healthH = stats.categoryBreakdown['Health'] ?? 0
  const personalH = (stats.categoryBreakdown['Social'] ?? 0) + (stats.categoryBreakdown['Family'] ?? 0)

  if (healthH > 0 && topCat?.[0] !== 'Health') extras.push(`${healthH}h on health`)
  if (personalH > 0 && topCat?.[0] !== 'Social' && topCat?.[0] !== 'Family') extras.push(`${personalH}h personal`)

  const extrasStr = extras.length > 0 ? `, with ${extras.join(' and ')} alongside` : ''

  const topStr = topCat
    ? `${topCat[0]} led the week at ${topCat[1]}h${extrasStr}.`
    : ''

  return `${intensity} week (${dateRange}) — ${stats.totalHours}h across ${stats.eventCount} events. ${topStr}`.trim()
}
