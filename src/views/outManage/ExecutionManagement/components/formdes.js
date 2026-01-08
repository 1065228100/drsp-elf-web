export const tableRules = [
  { label: '编号', prop: 'orderNo', width: 180, fixed: 'left', slot: true },
  { label: '名称', prop: 'name', width: 150 },
  { label: '状态', prop: 'status', width: 120, slot: true },
  { label: '发起服务站', prop: 'providerName', width: 150 },
  { label: '交付服务站', prop: 'cooperateProviderName', width: 150 },
  { label: '交付负责人', prop: 'cooperateName', width: 150 },
  { label: '任务情况', prop: 'taskCompleteCount', width: 150, slot: true },
  { label: '客户商名称', prop: 'customerTenantName', width: 150 },
  { label: '众包费用预算金额', prop: 'crowdSourcingBudget', width: 150 },
  { label: '众包费用审定金额', prop: 'settleApproveMoney', width: 150 },
  { label: '操作', prop: 'operation', width: 100, fixed: 'right', slot: true }
]
