function formatDate(date) {
  const year = date.getFullYear()
  let month = date.getMonth() + 1
  let day = date.getDate()
  let monthStr = month + ''
  let dayStr = day + ''
  if (day < 10) {
    dayStr = '0' + day
  }
  if (month < 10) {
    monthStr = '0' + month
  }
  return `${year}-${monthStr}-${dayStr}`
}

/**
 * 获取周的开始时间与结束时间
 * @param date 日期
 * @param offset 0 表示当前周，-1 表示上一个周，1 表示下一个周
 */
export const getWeekTime = (date, offset = 0) => {
  const currentDate = new Date(date)
  const currentDayOfWeek = currentDate.getDay()
  const startOfWeek = new Date(currentDate)
  startOfWeek.setDate(currentDate.getDate() - (currentDayOfWeek === 0 ? 6 : currentDayOfWeek - 1) + offset * 7) // 偏移多少周
  const endOfWeek = new Date(startOfWeek)
  endOfWeek.setDate(startOfWeek.getDate() + 6)

  return {
    beginDate: formatDate(startOfWeek),
    endDate: formatDate(endOfWeek)
  }
}

/**
 *  获取月
 * @param date 日期
 */
export const getMonthRange = (dateString, formInline) => {
  const currentDate = new Date(dateString)
  const startDay = formInline.startDate || 1
  const endDay = formInline.endDate || 31

  // 获取上个月的开始日期和当前月的最后一天
  const startOfLastMonth = new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1)
  const endOfCurrentMonth = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0) // 0 表示当前月最后一天

  // 处理日期范围的逻辑
  let beginDate, endDate

  if (formInline.startDate !== undefined && formInline.endDate !== undefined) {
    if (startDay > endDay) {
      // startDate > endDate 的情况
      beginDate = `${formatMonth(startOfLastMonth)}-${padZero(
        Math.min(startDay, getDaysInMonth(startOfLastMonth.getFullYear(), startOfLastMonth.getMonth() + 1))
      )}`
      endDate = `${formatMonth(endOfCurrentMonth)}-${padZero(endDay)}`
    } else {
      // startDate <= endDate 的情况
      beginDate = `${formatMonth(currentDate)}-${padZero(
        Math.min(startDay, getDaysInMonth(currentDate.getFullYear(), currentDate.getMonth() + 1))
      )}`
      endDate = `${formatMonth(currentDate)}-${padZero(
        Math.min(endDay, getDaysInMonth(currentDate.getFullYear(), currentDate.getMonth() + 1))
      )}`
    }
  } else {
    // formInline.startDate 或 formInline.endDate 为 null 的情况
    beginDate = `${formatMonth(currentDate)}-01`
    endDate = `${formatMonth(endOfCurrentMonth)}-${padZero(endOfCurrentMonth.getDate())}`
  }

  return {
    beginDate,
    endDate
  }
}

// 获取某年某月的天数
function getDaysInMonth(year, month) {
  return new Date(year, month, 0).getDate()
}

// 补零函数
function padZero(num) {
  return num < 10 ? '0' + num : num
}

function formatMonth(date) {
  const year = date.getFullYear()
  let month = date.getMonth() + 1
  let monthStr = month < 10 ? '0' + month : month
  return `${year}-${monthStr}`
}

/**
 * 获取季度
 * @param date 日期
 * @param offset 0 表示当前季度，-1 表示上一个季度，1 表示下一个季度
 */
export const getQuarterRange = (date, offset = 0) => {
  const currentDate = new Date(date)
  const currentMonth = currentDate.getMonth()
  // 计算当前季度：季度 = Math.floor(月份 / 3)
  let currentQuarter = Math.floor(currentMonth / 3) + offset
  let currentYear = currentDate.getFullYear()
  // 处理季度偏移及跨年
  while (currentQuarter < 0) {
    currentQuarter += 4
    currentYear -= 1
  }

  while (currentQuarter > 3) {
    currentQuarter -= 4
    currentYear += 1
  }
  const startMonth = currentQuarter * 3
  const endMonth = startMonth + 2
  const startOfQuarter = new Date(currentYear, startMonth, 1)
  const endOfQuarter = new Date(currentYear, endMonth + 1, 0) // 月份+1, 0 号表示上月的最后一天
  return {
    beginDate: formatDate(startOfQuarter),
    endDate: formatDate(endOfQuarter)
  }
}
/**
 * 获取年
 * @param date 日期
 * @param offset 0 表示当前年，-1 表示上一年，1 表示下一年
 */
export const getYearRange = (date, offset = 0) => {
  const currentDate = new Date(date)
  const currentYear = currentDate.getFullYear() + offset
  const startOfYear = new Date(currentYear, 0, 1)
  const endOfYear = new Date(currentYear, 11, 31)
  return {
    beginDate: formatDate(startOfYear),
    endDate: formatDate(endOfYear)
  }
}

const createButton = (
  title,
  type,
  beginDate,
  endDate,
  active = false,
  prevDisabled = false,
  nextDisabled = true,
  pickerDisabled = true,
  dateRange
) => ({
  title,
  type,
  beginDate,
  endDate,
  active,
  prevDisabled,
  nextDisabled,
  pickerDisabled,
  dateRange
})

export const getButtons = () => {
  let date = new Date()
  const weekRange = getWeekTime(date)
  const quarterRange = getQuarterRange(date)
  const yearRange = getYearRange(date)
  let btns = [
    createButton('本周', 'week', weekRange.beginDate, weekRange.endDate, false, false, true, true, []),
    createButton('本月', 'month', '', '', true, false, true, true, []),
    createButton('本季度', 'quarter', quarterRange.beginDate, quarterRange.endDate, false, false, true, true, []),
    createButton('本年', 'year', yearRange.beginDate, yearRange.endDate, false, false, true, true, []),
    createButton('自定义', 'custom', '', '', false, true, true, false, [])
  ]

  return btns
}
