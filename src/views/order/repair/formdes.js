///**************  公共  **************/
export const origins = {
  customer: { label: '客户创建', prop: 0, key: 0 },
  provider: { label: '服务商创建', prop: 1, key: 1 }
}
export const originList = Object.keys(origins).map((key) => origins[key])
export const orderPriorityList = [
  { key: 'NORMAL', label: '一般', color: 'blue' },
  { key: 'HIGH', label: '重要', color: '#8400FF' },
  { key: 'URGENT', label: '紧急', color: 'red' }
]
export const settledNeedList = [
  { key: '需要结算', label: '收费' },
  { key: '不需要结算', label: '免费' }
]
export const signTypeList = [
  { key: '现场签到', label: '现场签到' },
  { key: '异地签到', label: '异地签到' }
]
export const responseStatusList = [
  { key: 0, label: '正常' },
  { key: 1, label: '超时' }
]

export const keyToLabel = (k, a) => {
  const _a = a.find((i) => i.key == k)
  return _a ? _a.label : '--'
}
export const keyToKey = (k, a, _k) => {
  const _a = a.find((i) => i.key == k)
  return _a ? _a[_k] : '--'
}
///**************  end  **************/
///**************  维修单列表表头  **************/
export const repairTableRules = [
  { label: '维修单号', prop: 'orderNo', width: '180px', fixed: 'left', slot: true, disabeldSetHeader: true },
  { label: '服务站点', prop: 'providerName', width: 180, showOverflowTooltip: true, showHeader: true },
  { label: '工程师', prop: 'engineerNames', width: 140, showOverflowTooltip: true, showHeader: true },
  { label: '网点名称', prop: 'customerName', width: 160, showOverflowTooltip: true, showHeader: true },
  { label: '报修人', prop: 'creatorName', width: 140, showHeader: true },
  { label: '联系人', prop: 'contact', width: 140, showHeader: true },
  { label: '工单优先级', prop: 'priorityLevelDesc', slot: true, width: 120, showHeader: true },
  { label: '服务场景', prop: 'sceneName', slot: true, width: 120, showHeader: true },
  { label: '工单状态', prop: 'statusDesc', slot: true, width: 120, showHeader: true },
  { label: '维修车辆', prop: 'repairCarNumber', width: 160, showHeader: true },
  // extStatus 额外状态
  { label: '修订状态', prop: 'extStatusDesc', showHeader: true, width: 130 },
  { label: '签到方式', prop: 'signTypeDesc', showHeader: true, width: 130 },
  { label: '签到时间', prop: 'reachTimeDesc', showHeader: true, width: 160 },
  { label: '完工签到', prop: 'finishSignTypeDesc', showHeader: true, width: 130 },
  { label: '是否收费', prop: 'settledNeedDesc', showHeader: true, width: 130 },
  { label: '响应状态', prop: 'responseStatus', width: 120, slot: true, showHeader: true },
  { label: '响应处理人', prop: 'responseHandleUserNames', width: 160, showHeader: true },
  { label: '设备名称', prop: 'deviceAliasName', width: 120, showHeader: true },
  { label: '设备类型', prop: 'deviceName', width: 160, showHeader: true },
  { label: '故障类型', prop: 'desc', width: 180, showOverflowTooltip: true, showHeader: true },
  { label: '工单来源', prop: 'sourceDesc', width: 120, showHeader: true },
  { label: '预约时间', prop: 'visitTimeDesc', width: 160, showHeader: true },
  { label: '接单时间', prop: 'acceptedTimeDesc', width: 160, showHeader: true },
  { label: '完工时间', prop: 'finishTimeDesc', width: 160, showHeader: true },
  { label: '审核时间', prop: 'approveTimeDesc', width: 160, showHeader: true },
  { label: '创建时间', prop: 'createTimeDesc', width: 160, showHeader: true }
]
export const repairFilterList = [
  { key: 6, label: '按创建时间' },
  { key: 7, label: '按接单时间' },
  { key: 11, label: '按签到时间' },
  { key: 5, label: '按预约上门时间' },
  { key: 8, label: '按完工时间' },
  { key: 10, label: '按审核时间' }
]
///**************  end  **************/
