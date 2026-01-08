export const tableRules = [
  { label: '编号', prop: 'orderNo', width: 180, fixed: 'left', slot: true },
  { label: '发布商', prop: 'providerName', width: 150 },
  { label: '名称', prop: 'name', width: 150 },
  { label: '分包内容', prop: 'subcontractingContent', width: 250, slot: true, showOverflowTooltip: true },
  { label: '工期', prop: 'projectDuration', width: 250, slot: true },
  { label: '发布价格', prop: 'crowdSourcingBudget', width: 120 },
  { label: '我的报价', prop: 'cooperateBudget', width: 120 },
  { label: '众包单状态', prop: 'status', width: 120, slot: true },
  { label: '申请结果', prop: 'cooperateStatus', width: 120, slot: true },
  { label: '操作', prop: 'operation', width: 100, fixed: 'right', slot: true }
]
