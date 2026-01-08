import dayjs from 'dayjs'
// 协同申请 表格表头规则
export const applicationTableRules = [
  { label: '单号', prop: 'orderNo', width: '180px', showOverflowTooltip: true, slot: true },
  {
    label: '目标客户商',
    prop: 'customerName',
    width: 180,
    showOverflowTooltip: true,
    showHeader: true
  },
  { label: '目标机构网点', prop: 'customerTenantName', width: 140, showOverflowTooltip: true, showHeader: true },
  { label: '分配人员', prop: 'assignTime', width: 160, showOverflowTooltip: true, showHeader: true },
  { label: '服务场景', prop: 'sceneName', width: 140, showHeader: true },
  { label: '流转类型', prop: 'flowTypeDesc', width: 140, showHeader: true },
  { label: '申请产品|备件', prop: 'assignQuantity', width: 150, showHeader: true },
  { label: '状态', prop: 'statusDesc', width: 120, showHeader: true, slot: true },
  { label: '分配产品|备件数', prop: 'assignQuantity', width: 150, showHeader: true },
  { label: '申请操作人员', prop: 'creatorName', width: 120, showHeader: true },
  { label: '服务站点', prop: 'providerName', width: 120, showHeader: true },
  {
    label: '申请时间',
    prop: 'createTime',
    width: 160,
    showHeader: true,
    render: (val) => (val != '--' ? dayjs(+val).format('YYYY-MM-DD HH:mm:ss') : '--')
  },
  {
    label: '分配时间',
    prop: 'assignTime',
    width: 160,
    showHeader: true,
    render: (val) => (val != '--' ? dayjs(+val).format('YYYY-MM-DD HH:mm:ss') : '--')
  },
  {
    label: '领用时间',
    prop: 'receiveTime',
    width: 160,
    showHeader: true,
    render: (val) => (val != '--' ? dayjs(+val).format('YYYY-MM-DD HH:mm:ss') : '--')
  },
  { label: '申请备注', prop: 'memo', width: 120, showHeader: true, showOverflowTooltip: true },
  { label: '分配备注', prop: 'assignMemo', width: 120, showHeader: true, showOverflowTooltip: true },

  { label: '操作', prop: 'operations', width: 80, showHeader: true, fixed: 'right', slot: true }
]
// 协同分配 表格表头规则
export const allocationTableRules = [
  { label: '单号', prop: 'orderNo', width: '180px', showOverflowTooltip: true, slot: true },
  { label: '目标机构网点', prop: 'customerTenantName', width: 140, showOverflowTooltip: true, showHeader: true },
  { label: '分配人员', prop: 'assignTime', width: 160, showOverflowTooltip: true, showHeader: true },
  { label: '服务场景', prop: 'sceneName', width: 140, showHeader: true },
  { label: '流转类型', prop: 'flowTypeDesc', width: 140, showHeader: true },
  { label: '申请产品|备件', prop: 'assignQuantity', width: 150, showHeader: true },
  { label: '状态', prop: 'statusDesc', width: 120, showHeader: true, slot: true },
  { label: '分配产品|备件数', prop: 'assignQuantity', width: 150, showHeader: true },
  { label: '申请服务商', prop: 'providerName', width: 120, showHeader: true },
  { label: '申请操作人员', prop: 'creatorName', width: 120, showHeader: true },
  { label: '仓库', prop: 'warehouseName', width: 120, showHeader: true },
  {
    label: '申请时间',
    prop: 'createTime',
    width: 160,
    showHeader: true,
    render: (val) => (val != '--' ? dayjs(+val).format('YYYY-MM-DD HH:mm:ss') : '--')
  },
  {
    label: '分配时间',
    prop: 'assignTime',
    width: 160,
    showHeader: true,
    render: (val) => (val != '--' ? dayjs(+val).format('YYYY-MM-DD HH:mm:ss') : '--')
  },
  {
    label: '领用时间',
    prop: 'receiveTime',
    width: 160,
    showHeader: true,
    render: (val) => (val != '--' ? dayjs(+val).format('YYYY-MM-DD HH:mm:ss') : '--')
  },
  { label: '申请备注', prop: 'memo', width: 120, showHeader: true, showOverflowTooltip: true },
  { label: '分配备注', prop: 'assignMemo', width: 120, showHeader: true, showOverflowTooltip: true },
  { label: '领用备注', prop: 'receiveMemo', width: 120, showHeader: true, showOverflowTooltip: true },

  { label: '操作', prop: 'operations', width: 80, showHeader: true, fixed: 'right', slot: true }
]
