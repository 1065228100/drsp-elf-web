export const auditDialogAuTableRules = [
  { label: '器材名称', width: 200, prop: 'name', slot: true, showOverflowTooltip: true },
  { label: '品牌', width: 200, prop: 'brand', slot: true },
  { label: '型号', width: 200, prop: 'modelNumber', slot: true, showOverflowTooltip: true },
  { label: '数量', prop: 'installQuantity', width: 140, slot: true, },
  { label: '单位', prop: 'unit', width: 90, slot: true },
  { label: '来源', prop: 'type', width: 90, render: (val) => val == 1 ? '信息化' : val == 2 ? '库存' : '其他结算' },
  { label: '是否结算', prop: 'settled', width: 120, slot: true, },
  { label: '备注', prop: 'memo', width: 200, slot: true, },
  { label: '操作', prop: 'operation', slot: true, width: 80, fixed: 'right' }
]