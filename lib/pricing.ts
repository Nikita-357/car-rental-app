export function calculateTotalPrice(dailyRate: number, startDate: Date, endDate: Date): number {
  const days = Math.ceil((endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24))

  let total = dailyRate * days

  // Weekend surge: +15% if booking includes Sat/Sun
  const current = new Date(startDate)
  while (current < endDate) {
    const dayOfWeek = current.getDay()
    if (dayOfWeek === 0 || dayOfWeek === 6) {
      total += dailyRate * 0.15
      break
    }
    current.setDate(current.getDate() + 1)
  }

  // Long-term discount: -10% if > 7 days
  if (days > 7) {
    total *= 0.9
  }

  return Math.round(total)
}
