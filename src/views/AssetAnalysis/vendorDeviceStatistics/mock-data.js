/**
 * 仓库设备统计模拟数据
 */

// 默认柱状图数据
const defaultBarData = [
  { name: '新设备库', value: 24 },
  { name: '旧设备库', value: 3 },
  { name: '维修库', value: 8 },
  { name: '报废库', value: 2 },
  { name: '排查库', value: 7 }
]

// 默认饼图数据
const defaultPieData = [
  { name: '探测系统', value: 32 },
  { name: '对讲系统', value: 3 },
  { name: '网络设备', value: 24 },
  { name: '门禁系统', value: 21 },
  { name: '安防系统', value: 3 },
  { name: '电源设备', value: 6 },
  { name: '视频安防', value: 12 }
]

/**
 * 生成随机的饼图数据
 * @returns {Array} 随机生成的饼图数据
 */
const getRandomPieData = () => {
  return [
    { name: '探测系统', value: Math.floor(Math.random() * 50) + 10 },
    { name: '对讲系统', value: Math.floor(Math.random() * 20) + 1 },
    { name: '网络设备', value: Math.floor(Math.random() * 30) + 10 },
    { name: '门禁系统', value: Math.floor(Math.random() * 40) + 5 },
    { name: '安防系统', value: Math.floor(Math.random() * 15) + 2 },
    { name: '电源设备', value: Math.floor(Math.random() * 25) + 3 },
    { name: '视频安防', value: Math.floor(Math.random() * 35) + 5 },
    { name: 'NVR', value: Math.floor(Math.random() * 10) + 1 },
    { name: '索尼', value: Math.floor(Math.random() * 10) + 1 },
    { name: '海康', value: Math.floor(Math.random() * 10) + 1 },
    { name: '大华', value: Math.floor(Math.random() * 10) + 1 },
    { name: 'sony', value: Math.floor(Math.random() * 10) + 1 },
    { name: '尼康', value: Math.floor(Math.random() * 10) + 1 },
    { name: '佳能', value: Math.floor(Math.random() * 10) + 1 }
  ]
}

/**
 * 生成随机的柱状图数据
 * @returns {Array} 随机生成的柱状图数据
 */
const getRandomBarData = () => {
  return [
    { name: '新设备库', value: Math.floor(Math.random() * 30) + 1 },
    { name: '旧设备库', value: Math.floor(Math.random() * 30) + 1 },
    { name: '维修库', value: Math.floor(Math.random() * 30) + 1 },
    { name: '报废库', value: Math.floor(Math.random() * 30) + 1 },
    { name: '排查库', value: Math.floor(Math.random() * 30) + 1 }
  ]
}

/**
 * 示例概览数据
 */
const overviewData = [
  { num: 1588, name: '总库存' },
  { num: 1151, name: '新设备库' },
  { num: 2121, name: '旧设备库' },
  { num: 2121, name: '维修库' },
  { num: 21210, name: '报废库' },
  { num: 121212, name: '排查库' }
]

/**
 * 仓库选项
 */
const warehouseOptions = [
  { value: '', label: '全部库' },
  { value: '1', label: '新设备库' },
  { value: '2', label: '旧设备库' },
  { value: '3', label: '维修库' },
  { value: '4', label: '报废库' },
  { value: '5', label: '排查库' }
]

export const mockChartData = {
  defaultBarData,
  defaultPieData,
  getRandomPieData,
  getRandomBarData,
  overviewData,
  warehouseOptions
}
