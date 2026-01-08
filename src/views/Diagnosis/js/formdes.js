import { OrderOperates } from '@/config/enums'
import Utils from '@/utils'

const yToRan = (year, start, end, month) => {
  if (month) {
    return [`${year}-${month}-${start}`, `${year}-${month}-${end}`]
  }
  return [`${year}-${start}`, `${year}-${end}`]
}

//获取时间范围内的半年差
const getHalfYearCircular = (sMonth, eMonth, ylist) => {
  const sy = ylist[0]
  const ey = ylist[ylist.length - 1]
  const halfYearCircularList = []

  function halfPush(year, key) {
    if (key === 3) {
      halfYearCircularList.push({ label: `${year}年上半年度`, key: `${year}年上半年度` })
      halfYearCircularList.push({ label: `${year}年下半年度`, key: `${year}年下半年度` })
    } else {
      halfYearCircularList.push({
        label: `${year}年${key === 1 ? '上' : '下'}半年度`,
        key: `${year}年${key === 1 ? '上' : '下'}半年度`
      })
    }
  }
  if (ylist.length == 1) {
    if (sMonth <= 6 && eMonth <= 6) {
      halfPush(sy, 1)
    } else if (sMonth >= 6 && eMonth >= 6) {
      halfPush(sy, 2)
    } else {
      halfPush(sy, 3)
    }
    return halfYearCircularList
  }
  sMonth <= 6 ? halfPush(sy, 3) : halfPush(sy, 2)
  if (ylist.length >= 3) {
    const reduceLength = ylist.length - 2
    for (let index = ylist[1]; index < ylist[1] + reduceLength; index++) {
      halfPush(index, 3)
    }
  }
  eMonth <= 6 ? halfPush(ey, 1) : halfPush(ey, 3)
  return halfYearCircularList
}
//获取时间范围内的年差
const getYearCircular = (sMonth, eMonth, ylist) => {
  const yearCircularList = []
  const sy = ylist[0]
  for (let i = 0; i < ylist.length; i++) {
    yearCircularList.push({ label: sy + i + '年度', key: sy + i + '年度' })
  }
  return yearCircularList
}
//获取时间范围内的月度差
const getMonthCircular = (sMonth, eMonth, ylist) => {
  const monthCircularList = []
  const sy = ylist[0]
  const ey = ylist[ylist.length - 1]

  function monthPush(y, m) {
    const diffItem = { label: `${y}年${padMonthWithZero(m)}月`, key: `${y}年${padMonthWithZero(m)}月` }
    monthCircularList.push(diffItem)
  }
  if (ylist.length == 1) {
    const diffMonth = eMonth - sMonth + 1
    for (let i = 0; i < diffMonth; i++) {
      monthPush(sy, parseInt(sMonth) + i)
    }
    return monthCircularList
  }
  //如果年份list有2条，需要计算开始年份-12月，计算1月-结束年份
  const diffMonth = 12 - sMonth
  for (let i = 0; i < diffMonth + 1; i++) {
    monthPush(sy, parseInt(sMonth) + i)
  }
  //如果年份list有2条以上，需要计算在中间重复插入1-12月
  if (ylist.length > 2) {
    //需要循环月份的次数
    const reduceLength = ylist.length - 2
    for (let index = ylist[1]; index < ylist[1] + reduceLength; index++) {
      //循环12个月
      for (let i = 0; i < 12; i++) {
        monthPush(index, i + 1)
      }
    }
  }
  for (let i = 0; i < eMonth; i++) {
    monthPush(ey, i + 1)
  }

  return monthCircularList
}
//获取时间范围内的季度差
const getQuarterCircular = (sMonth, eMonth, ylist) => {
  const sy = ylist[0]
  const ey = ylist[ylist.length - 1]
  const quarterCircularList = []
  if (ylist.length == 1) {
    const s_diffQuarter = parseInt((sMonth - 1) / 3)
    const diffQuarter = parseInt((eMonth - 1) / 3) - parseInt((sMonth - 1) / 3)
    for (let i = 0; i <= diffQuarter; i++) {
      const diffItem = { label: `${sy}年第${s_diffQuarter + 1 + i}季度`, key: `${sy}年第${s_diffQuarter + 1 + i}季度` }
      quarterCircularList.push(diffItem)
    }
    return quarterCircularList
  }
  const s_diffQuarter = parseInt((sMonth - 1) / 3)
  const e_diffQuarter = parseInt((eMonth - 1) / 3)
  for (let i = 0; i <= 3 - s_diffQuarter; i++) {
    const diffItem = {
      label: `${sy}年第${s_diffQuarter + i + 1}季度`,
      key: `${sy}年第${s_diffQuarter + i + 1}季度`
    }
    quarterCircularList.push(diffItem)
  }
  if (ylist.length >= 3) {
    const reduceLength = ylist.length - 2
    for (let index = ylist[1]; index < ylist[1] + reduceLength; index++) {
      //循环12个月
      for (let i = 0; i < 4; i++) {
        const diffItem = { label: `${index}年第${i + 1}季度`, key: `${index}年第${i + 1}季度` }
        quarterCircularList.push(diffItem)
      }
    }
  }
  for (let i = 0; i <= e_diffQuarter; i++) {
    const diffItem = { label: `${ey}年第${i + 1}季度`, key: `${ey}年第${i + 1}季度` }
    quarterCircularList.push(diffItem)
  }
  return quarterCircularList
}

//获取时间范围内的双月度差
const getDoubleMonthCircular = (start, end) => {
  // 将输入的字符串时间转换为Date对象
  const startDate = new Date(start)
  const endDate = new Date(end)
  // 初始化结果数组
  const ranges = []
  // 当前处理的月份
  let currentMonth = startDate.getMonth()
  // 结束月份（因为endTime是截止月份的最后一天，所以需要减去1来得到正确的月份）
  let endMonth = endDate.getMonth()
  while (currentMonth <= endMonth) {
    // 计算双月的开始和结束月份名称
    const startMonthName = `${startDate.getFullYear()}年${padMonthWithZero(currentMonth + 1)}月`
    let nextMonth = currentMonth + 1
    if (nextMonth > 11) {
      // 如果到达年底，则跨年
      startDate.setFullYear(startDate.getFullYear() + 1)
      nextMonth = 0 // 下个月变更为次年的第一个月
    }
    const endMonthName = `${padMonthWithZero(nextMonth + 1)}月`
    // 格式化并添加到结果数组
    ranges.push(`${startMonthName}～${endMonthName}`)
    // 移动到下一个双月的开始
    currentMonth += 2
    startDate.setMonth(currentMonth) // 更新startDate以处理跨年的情况
  }
  const rangeList = []
  ranges.forEach((v) => {
    rangeList.push({ key: v, label: v })
  })
  return rangeList
}

//**************  排查项目  **************/
//排查项目 - 排查项目列表表头
export const diagnosisProcessTableRules = [
  { label: '项目编号', prop: 'orderNo', width: 200, slot: true, disabeldSetHeader: true },
  { label: '项目名称', prop: 'name', width: 150, showOverflowTooltip: true, setHeader: true },
  { label: '下单机构', prop: 'customerName', width: 150, showOverflowTooltip: true, setHeader: true },
  { label: '所属客户商', prop: 'customerTenantName', width: 150, showOverflowTooltip: true, setHeader: true },
  { label: '周期类别', prop: 'frequencyDesc', width: 150, setHeader: true },
  { label: '项目状态', prop: 'statusDesc', width: 100, slot: true, setHeader: true },
  { label: '排查任务数', prop: 'taskOverview', slot: true, width: 150, showOverflowTooltip: true, setHeader: true },
  { label: '项目起止时间', prop: 'beginTimeDesc', slot: true, width: 120, setHeader: true },
  { label: '终止时间', prop: 'finishTimeDesc', width: 160, setHeader: true },
  { label: '创建时间', prop: 'createTimeDesc', width: 160, setHeader: true }
]
//排查项目 - 排查项目详情 - 下载附件列表表头
export const downLoadTableRules = [
  { label: '文件名', prop: 'fileName', width: 180 },
  { label: '文件大小', prop: 'size', width: 140, render: (val) => formatBytes(val) },
  { label: '上传者', prop: 'creatorName', width: 120 },
  { label: '上传日期', prop: 'createTime', width: 180, render: (val) => Utils.timeFormat(val, 'YYYY-MM-DD HH:mm:ss') },
  { label: '操作', prop: 'operation', slot: true, fixed: 'right' }
]
//排查项目 - 排查项目详情 - 排查任务列表表头
export const diagnosisDetailTableRules = [
  { label: '任务编号', width: 180, prop: 'orderNo', slot: true, align: 'center' },
  { label: '任务名称', width: 200, prop: 'taskName', setHeader: true },
  { label: '排查周期', width: 160, prop: 'cycle', setHeader: true },
  { label: '任务状态', prop: 'status', width: 100, slot: true, setHeader: true },
  { label: '任务进度', prop: 'progress', width: 120, slot: true, setHeader: true },
  { label: '排查起止时间', prop: 'startTime', width: 120, slot: true, setHeader: true },
  { label: '负责站点', width: 120, prop: 'providerName', disabeldSetHeader: true },
  { label: '结束时间', prop: 'finishTimeDesc', width: 180, setHeader: true },
  { label: '发布时间', prop: 'publishTimeDesc', width: 180, setHeader: true },
  { label: '创建时间', prop: 'createTimeDesc', width: 180, setHeader: true }
]
//排查任务的任务状态
export const diagnosisTaskStatusMap = {
  0: { key: 0, label: '未发布', color: '#F4A126', tagBack: '#FFFAF0' },
  1: { key: 1, label: '进行中', color: '#0366FF', tagBack: '#ECF4FF' },
  2: { key: 2, label: '已完成', color: '#0EACA1', tagBack: '#E7F5F4' }
}
export const diagnosisTaskStatusList = Object.values(diagnosisTaskStatusMap)

export const repairFilterList = [
  { key: 6, label: '按创建时间' },
  { key: 5, label: '按上门时间' },
  { key: 7, label: '按接单时间' },
  { key: 8, label: '按完工时间' }
]
//项目管理 - 排查项目 -创建项目-排查类型
export const diagnosisTypeList = [
  { key: 0, label: '【单月度】' },
  { key: 4, label: '【双月度】' },
  { key: 1, label: '【季度】' },
  { key: 2, label: '【半年度】' },
  { key: 3, label: '【年度】' },
  { key: 5, label: '【自定义】' }
]
export const diagnosisCreateRules = {
  name: [
    { required: true, message: '请输入排查项目名称', trigger: 'bulr' },
    { min: 2, max: 30, message: '项目名称长度限制2～30个字符', trigger: 'bulr' }
  ],
  customerTenantId: [{ required: true, message: '请选择所属客户商', trigger: 'bulr' }],
  customerId: [{ required: true, message: '请选择下单机构', trigger: 'bulr' }],
  frequency: [{ required: true, message: '请选择周期类别', trigger: 'bulr' }],
  time: [{ required: true, message: '请选择项目服务起止日期', trigger: 'bulr' }]
}
//项目状态枚举对象
export const diagnosisProcessStatus = {
  IN_PROGRESS: {
    key: 'IN_PROGRESS',
    label: '服务中',
    color: '#0366FF',
    tagBack: '#ECF4FF',
    handles: [OrderOperates.back]
  },
  FINISH: {
    key: 'FINISH',
    label: '已完成',
    color: '#0EACA1',
    tagBack: '#E7F5F4',
    handles: [OrderOperates.back]
  }
}
//项目状态枚举列表
export const diagnosisProcessStatusList = Object.values(diagnosisProcessStatus)
export const diagnosisCreateFormRules = {
  providerId: [{ required: true, message: '请选择服务站点' }],
  chargeUserNo: [{ required: true, message: '请选择负责人' }],
  maintainId: [{ required: true, message: '请选择排查项目' }],
  frequency: [{ required: true, message: '请选择排查类型' }],
  cycle: [{ required: true, message: '请选择排查周期' }],
  planTime: [{ required: true, message: '请选择排查时间' }]
}
///**************  end  **************/

//**************  推算工具类  **************/
//1.1 推算工具类 - 根据key值和circularList计算出年月日选择默认范围
export const circularToRange = (key, lebel) => {
  if (key == 0) {
    const monthList = lebel.split('年')
    const year = monthList[0]
    const monthKey = parseInt(monthList[1].replace('月', ''))
    const bigMonth = [1, 3, 5, 7, 8, 10, 12]
    if (monthKey == 2) {
      const isRun = (year % 4 == 0 && year % 100 !== 0) || year % 400 === 0
      return yToRan(year, '01', isRun ? '29' : '28', monthKey)
    } else if (bigMonth.includes(monthKey)) {
      return yToRan(year, '01', '31', monthKey)
    }
    return yToRan(year, '01', '30', monthKey)
  }
  if (key == 1) {
    const quarterlist = lebel.split('年第')
    const year = quarterlist[0]
    const quarterkey = quarterlist[1].substr(0, 1)
    if (quarterkey == 1) {
      return yToRan(year, '01-01', '03-31')
    }
    if (quarterkey == 2) {
      return yToRan(year, '04-01', '06-30')
    }
    if (quarterkey == 3) {
      return yToRan(year, '07-01', '09-30')
    }
    if (quarterkey == 4) {
      return yToRan(year, '10-01', '12-31')
    }
  }
  if (key == 2) {
    const year = parseInt(lebel.substr(0, 4))
    const isFirstHalf = lebel.includes('上半年度')
    return isFirstHalf ? yToRan(year, '01-01', '06-30') : yToRan(year, '07-01', '12-31')
  }
  if (key == 3) {
    const year = parseInt(lebel.replace('年度'))
    return yToRan(year, '01-01', '12-31')
  }
  //双月
  if (key == 4) {
    // 分割并提取年份、开始月份和结束月份
    const [yearMonthStart, monthEnd] = lebel.split('年').join('').split('月～')
    const year = parseInt(yearMonthStart.slice(0, 4))
    const startMonth = parseInt(yearMonthStart.slice(4))
    const endMonth = parseInt(monthEnd)
    // 计算每月的最后一日
    const getMonthLastDay = (year, month) => {
      return new Date(year, month, 0).getDate()
    }
    const startDate = `${year}-${startMonth.toString().padStart(2, '0')}-01`
    const endDate = `${year}-${endMonth.toString().padStart(2, '0')}-${getMonthLastDay(year, endMonth)}`
    return [startDate, endDate]
  }
}
//1.2 推算工具类 - 根据当前时间推算时间段
export const timeToRange = (key) => {
  let time = Utils.timeFormat(new Date(), 'YYYY-MM-DD')
  const timeList = time.split('-') //获取年月日列表
  const bigMonth = [1, 3, 5, 7, 8, 10, 12] //获取大月列表
  const yearKey = timeList[0] //获取年份
  const monthKey = timeList[1] //获取月份
  const _monthKey = parseInt(monthKey) //获取月份number类型
  // 当月范围逻辑推算
  if (key == 0) {
    if (_monthKey == 2) {
      const isRun = (yearKey % 4 == 0 && yearKey % 100 !== 0) || yearKey % 400 === 0
      return yToRan(yearKey, '01', isRun ? '29' : '28', monthKey)
    }
    const isBig = bigMonth.includes(_monthKey)
    return yToRan(yearKey, '01', isBig ? '31' : '30', monthKey)
  }
  //当前双月范围逻辑推算
  if (key == 4) {
    if ([1, 2].includes(_monthKey)) {
      const isRun = (yearKey % 4 == 0 && yearKey % 100 !== 0) || yearKey % 400 === 0
      return [`${yearKey}-01-01`, `${yearKey}-02-${isRun ? '29' : '28'}`]
    }
    const isSingular = _monthKey % 2 !== 0 //判断当前月份是否为单数
    const dayKey = bigMonth.includes(_monthKey) ? '31' : '30' //根据当前是否为大月判断末尾日期
    let startMonth,
      endMonth = monthKey
    if (isSingular) {
      endMonth = padMonthWithZero(_monthKey + 1)
    } else {
      startMonth = padMonthWithZero(_monthKey - 1)
    }
    return [`${yearKey}-${startMonth}-01`, `${yearKey}-${endMonth}-${dayKey}`]
  }
  //当季逻辑推算
  if (key == 1) {
    return getQuarter(_monthKey, yearKey)
  }
  //当前半年逻辑推算
  if (key == 2) {
    const isFirstHalf = [1, 2, 3, 4, 5, 6].includes(_monthKey)
    return isFirstHalf ? yToRan(yearKey, '01-01', '06-30') : yToRan(yearKey, '07-01', '12-31')
  }
  //当年逻辑推算
  if (key == 3) {
    return yToRan(yearKey, '01-01', '12-31')
  }

  function getQuarter(mKey, yKey) {
    if ([1, 2, 3].includes(mKey)) {
      return yToRan(yKey, '01-01', '03-31')
    }
    if ([4, 5, 6].includes(mKey)) {
      return yToRan(yKey, '04-01', '06-30')
    }
    if ([7, 8, 9].includes(mKey)) {
      return yToRan(yKey, '07-01', '09-30')
    }
    if ([10, 11, 12].includes(mKey)) {
      return yToRan(yKey, '10-01', '12-31')
    }
  }
}
//月份补0
function padMonthWithZero(month) {
  return month.toString().padStart(2, '0')
}

///计算排查周期
//排查项目详情根据排查类型获取排查周期
export const getCircularList = (key, start, end) => {
  if (!start && !end) {
    if (key == 0) {
      return [
        { label: '1月', key: '1' },
        { label: '2月', key: '2' },
        { label: '3月', key: '3' },
        { label: '4月', key: '4' },
        { label: '5月', key: '5' },
        { label: '6月', key: '6' },
        { label: '7月', key: '7' },
        { label: '8月', key: '8' },
        { label: '9月', key: '9' },
        { label: '10月', key: '10' },
        { label: '11月', key: '11' },
        { label: '12月', key: '12' }
      ]
    } else if (key == 1) {
      return [
        { label: '第一季度', key: 'Q1' },
        { label: '第二季度', key: 'Q2' },
        { label: '第三季度', key: 'Q3' },
        { label: '第四季度', key: 'Q4' }
      ]
    } else if (key == 2) {
      return [
        { label: '上半年度', key: 'H1' },
        { label: '下半年度', key: 'H2' }
      ]
    }
    return [{ label: '年度', key: 'Y' }]
  }
  ///当有开始时间和结束时间时
  //切割开始时间
  const _s = start.split('-')
  const _s_year = _s[0]
  const startMonth = _s[1]
  //切割结束时间
  const _e = end.split('-')
  const _e_year = _e[0]
  const endMonth = _e[1]
  //提取年份差额list
  const diffYear = _e_year - _s_year
  const diffYearList = []
  for (let i = 0; i < diffYear + 1; i++) {
    diffYearList.push(parseInt(_s_year) + i)
  }
  if (key === 0) {
    return getMonthCircular(startMonth, endMonth, diffYearList)
  }
  if (key === 1) {
    return getQuarterCircular(startMonth, endMonth, diffYearList)
  }
  if (key === 2) {
    return getHalfYearCircular(startMonth, endMonth, diffYearList)
  }
  if (key === 3) {
    return getYearCircular(startMonth, endMonth, diffYearList)
  }
  if (key === 4) {
    return getDoubleMonthCircular(start, end)
  }
}

function formatBytes(bytes) {
  if (bytes === 0) {
    return '0 B'
  }
  const k = 1024
  const sizes = ['B', 'KB', 'MB', 'GB', 'TB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
}

//新增排查任务的表单规则
export const addTaskRules = {
  maintainId: [{ required: true, message: '请选择项目名称', trigger: 'change' }],
  customerTenantId: [{ required: true, message: '请选择客户商', trigger: 'change' }],
  customerId: [{ required: true, message: '请选择下单机构', trigger: 'change' }],
  taskName: [
    { required: true, message: '请输入任务名称', trigger: 'change' },
    { min: 2, max: 30, message: '任务名称长度限制2~30个字符', trigger: 'change' }
  ],
  customerIds: [{ required: true, message: '请选择排查范围', trigger: 'change' }],
  cycle: [{ required: true, message: '请选择排查周期', trigger: 'change' }],
  planTime: [{ required: true, message: '请选择排查起止日期', trigger: 'change' }],
  providerId: [{ required: true, message: '请选择服务站点', trigger: 'change' }],
  ownerUserName: [{ required: true, message: '请选择站点负责人', trigger: 'change' }]
}

//排查任务列表
export const planTableRules = [
  { label: '任务编号', width: 180, prop: 'orderNo', slot: true, disabeldSetHeader: true },
  { label: '任务名称', width: 200, prop: 'taskName', setHeader: true },
  { label: '项目名称', width: 120, prop: 'maintainName', setHeader: true },
  { label: '排查周期', width: 160, prop: 'cycle', setHeader: true },
  { label: '任务状态', prop: 'status', width: 100, slot: true, setHeader: true },
  { label: '任务进度', prop: 'progress', slot: true, width: 120, setHeader: true },
  { label: '下单机构', width: 120, prop: 'customerName', setHeader: true },
  { label: '所属客户商', width: 120, prop: 'customerTenantName', setHeader: true },
  { label: '排查范围', prop: 'customers', slot: true, width: 120, setHeader: true },
  { label: '排查起止时间', prop: 'startTime', width: 120, slot: true, setHeader: true },
  { label: '负责站点', width: 120, prop: 'providerName', disabeldSetHeader: true },
  { label: '结束时间', prop: 'finishTimeDesc', width: 120, setHeader: true },
  { label: '发布时间', prop: 'publishTimeDesc', width: 180, setHeader: true },
  { label: '创建时间', prop: 'createTimeDesc', width: 180, setHeader: true }
]

//排查单-表格表头
export const taskDiagnosisOrderFormRules = [
  { label: '排查单号', prop: 'orderNo', width: 180, fixed: 'left', slot: true, disabeldSetHeader: true },
  { label: '服务站点', prop: 'providerName', width: 200, showOverflowTooltip: true, setHeader: true },
  { label: '工程师', prop: 'engineerNames', width: 200, setHeader: true },
  { label: '网点名称', prop: 'childCustomerName', width: 200, showOverflowTooltip: true, setHeader: true },
  { label: '工单状态', prop: 'status', slot: true, width: 120, setHeader: true },
  { label: '响应状态', prop: 'responseStatus', slot: true, width: 120, setHeader: true },
  { label: '响应处理人', prop: 'responseHandleUserNames', width: 160, setHeader: true },
  { label: '任务名称', prop: 'taskName', width: 200, setHeader: true },
  { label: '接单时间', prop: 'acceptedTimeDesc', width: 160, setHeader: true },
  { label: '完工时间', prop: 'finishTimeDesc', width: 160, setHeader: true },
  { label: '审核时间', prop: 'approveTimeDesc', width: 160, setHeader: true },
  { label: '创建时间', prop: 'createTimeDesc', width: 160, setHeader: true }
]
//排查单-排序筛选列表
export const diagnosisFilterTimes = [
  { key: 6, label: '按创建时间' },
  { key: 7, label: '按接单时间' },
  { key: 8, label: '按完工时间' },
  { key: 10, label: '按审核时间' }
]

export const diagnosisStatusList = [
  { key: 0, label: '正常' },
  { key: 1, label: '超时' }
]

export const signTypeList = [
  { key: '现场签到', label: '现场签到' },
  { key: '异地签到', label: '异地签到' }
]

//新增排查单的表单规则
export const addOrderFormRules = {
  providerId: [{ required: true, message: '请选择服务站点', trigger: 'change' }],
  maintainPlanId: [{ required: true, message: '请选择排查任务', trigger: 'change' }],
  sCustomerId: [{ required: true, message: '请选择网点', trigger: 'change' }],
  planTime: [{ required: true, message: ' ', trigger: 'change' }],
  address: [{ required: true, message: ' ', trigger: 'change' }]
}

//排查单-表格表头
export const diagnosisOrderFormRules = [
  { label: '排查单号', prop: 'orderNo', width: 180, fixed: 'left', slot: true, disabeldSetHeader: true },
  { label: '网点名称', prop: 'childCustomerName', width: 200, showOverflowTooltip: true, setHeader: true },
  { label: '工单状态', prop: 'statusDesc', slot: true, width: 120, setHeader: true },
  { label: '签到方式', prop: 'signType', width: 130, showHeader: true },
  { label: '响应状态', prop: 'responseStatus', slot: true, width: 120, render: (val) => val || '--', setHeader: true },
  { label: '响应处理人', prop: 'responseHandleUserNames', width: 160, setHeader: true },
  { label: '服务站点', prop: 'providerName', width: 200, showOverflowTooltip: true, setHeader: true },
  { label: '工程师', prop: 'engineerNames', width: 200, setHeader: true },
  { label: '任务名称', prop: 'taskName', width: 200, setHeader: true },
  { label: '排查周期', prop: 'cycle', width: 150, setHeader: true },
  { label: '任务状态', prop: 'taskStatusDesc', slot: true, width: 120, setHeader: true },
  { label: '项目名称', prop: 'maintainName', width: 200, setHeader: true },
  { label: '接单时间', prop: 'acceptedTimeDesc', width: 160, setHeader: true },
  { label: '完工时间', prop: 'finishTimeDesc', width: 160, setHeader: true },
  { label: '审核时间', prop: 'approveTimeDesc', width: 160, setHeader: true },
  { label: '创建时间', prop: 'createTimeDesc', width: 160, setHeader: true }
]

export const detailDeviceTableRules = [
  { label: '设备名称', prop: 'deviceName', width: 200, showOverflowTooltip: true, disabeldSetHeader: true },
  { label: '设备类型', prop: 'productName', width: 150, showOverflowTooltip: true, setHeader: true },
  { label: '设备型号', prop: 'specification', width: 150, showOverflowTooltip: true, setHeader: true },
  { label: '设备厂商', prop: 'manufacturerName', width: 150, showOverflowTooltip: true, showHeader: true },
  { label: '资产序列号', prop: 'fixedAssetNum', width: 200, showOverflowTooltip: true, setHeader: true },
  { label: '核查时间', prop: 'createTime', slot: true, width: 150, setHeader: true }
]

export const diagnosisDeviceTableRules = [
  { label: '设备名称', prop: 'deviceName', width: 200, fixed: 'left', disabeldSetHeader: true },
  { label: '设备类型', prop: 'productName', width: 150, showOverflowTooltip: true, setHeader: true },
  { label: '设备型号', prop: 'specification', width: 150, setHeader: true },
  { label: '设备厂商', prop: 'manufacturerName', width: 150, showHeader: true },
  { label: '所属网点', prop: 'customerOrgName', width: 200, showOverflowTooltip: true, showHeader: true },
  { label: 'RFID/二维码标签', prop: 'fixedAssetNum', width: 250, showOverflowTooltip: true, showHeader: true },
  { label: '核查单号', prop: 'orderNo', width: 160, setHeader: true },
  { label: '核查时间', prop: 'createTime', slot: true, width: 200, setHeader: true },
  { label: '操作', prop: 'operation', slot: true, width: 100, fixed: 'right', setHeader: true }
]
