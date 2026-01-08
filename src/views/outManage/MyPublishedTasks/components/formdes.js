export const tableRules = [
  { label: '编号', prop: 'orderNo', width: 180, fixed: 'left', slot: true },
  { label: '众包名称', prop: 'name', width: 150 },
  { label: '发起服务站', prop: 'providerName', width: 150 },
  { label: '发起人', prop: 'creatorName', width: 120 },
  { label: '众包费用预算金额', prop: 'crowdSourcingBudget', width: 150 },
  { label: '状态', prop: 'statusDesc', width: 120, slot: true },
  { label: '关联工单', prop: 'associationOrderNo', width: 180 },
  { label: '客户商名称', prop: 'customerTenantName', width: 180, showOverflowTooltip: true },
  { label: '网点名称', prop: 'customerName', width: 180, showOverflowTooltip: true },
  { label: '操作', prop: 'operation', width: 120, fixed: 'right', slot: true }
]
