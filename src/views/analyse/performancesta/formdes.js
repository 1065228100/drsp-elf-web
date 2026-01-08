import Utils from '@/utils'

const filterTimes = [
  { prop: 6, label: '按创建时间' },
  { prop: 7, label: '按接单时间' },
  { prop: 5, label: '按预约上门时间' },
  { prop: 8, label: '按完工时间' }
]

const tableRules = [
  { label: '所属服务站点', prop: 'providerName', fixed: 'left', slot: true },
  { label: '绩效总值', prop: 'scoreTotal' },
  { label: '维修单绩效值', prop: 'wxNum' },
  { label: '巡检单绩效值', prop: 'xjNum' },
  { label: '事项单绩效值', prop: 'sxNum' }
]

const quarters = [
  { label: '第一季度', value: '1' },
  { label: '第二季度', value: '2' },
  { label: '第三季度', value: '3' },
  { label: '第四季度', value: '4' }
]

export default {
  filterTimes,
  tableRules,
  quarters
}
