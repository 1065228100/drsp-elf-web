export const filterTimes = [
  { prop: 6, label: '按创建时间' },
  { prop: 7, label: '按接单时间' },
  { prop: 5, label: '按预约上门时间' },
  { prop: 8, label: '按完工时间' }
]

export const queryTimeTypeList = [
  { key: 6, label: '创建工单' },
  { key: 7, label: '接单工单' },
  { key: 8, label: '完工工单' },
  { key: 10, label: '审核工单' }
]
export const tableRules = [
  { label: '所属服务站点', prop: 'orderNo', fixed: 'left', slot: true },
  { label: '绩效总值', prop: 'providerName' },
  { label: '维修单绩效值', prop: 'maintainName' },
  { label: '巡检单绩效值', prop: 'quarter' },
  { label: '事项单绩效值', prop: 'maintainName', slot: true }
]

export const quarters = [
  { label: '第一季度', value: '1' },
  { label: '第二季度', value: '2' },
  { label: '第三季度', value: '3' },
  { label: '第四季度', value: '4' }
]

export const orderTypeList = [
  { label: '维修单 ', key: 1 },
  { label: '工程单', key: 2 },
  { label: '巡检单', key: 3 },
  { label: '事项单', key: 4 },
  { label: '值守单', key: 5 }
]
export const customColors = ['#5470C6', '#FAC858', '#92CC76', '#C180FF']

export const keyToLabel = (k, a) => {
  const _a = a.find((i) => i.key == k)
  return _a ? _a.label : '--'
}

export default {
  filterTimes,
  tableRules,
  quarters
}
