export const auditDialogAuTableRules = [
  { label: '器材名称', width: 200, prop: 'name', slot: true, showOverflowTooltip: true },
  { label: '品牌', width: 200, prop: 'brand', slot: true },
  { label: '型号', width: 200, prop: 'modelNumber', slot: true, showOverflowTooltip: true },
  { label: '数量', prop: 'installQuantity', width: 140, slot: true },
  { label: '库存', prop: 'canUsedQuantity', width: 140, slot: true },
  { label: '出库数量', prop: 'outStoreQuantity', width: 140, slot: true },
  { label: '虚拟出库数量', prop: 'virtualOutStoreQuantity', width: 140, slot: true },
  { label: '单位', prop: 'unit', width: 90, slot: true },
  {
    label: '来源',
    prop: 'type',
    width: 90,
    render: (val) => (val == 1 ? '信息化' : val == 2 ? '库存' : '其他结算'),
    slot: true
  },
  { label: '是否结算', prop: 'settled', width: 120, slot: true },
  { label: '是否甲供', prop: 'reused', width: 120, slot: true },
  { label: '备注', prop: 'memo', width: 200, slot: true },
  { label: '操作', prop: 'operation', slot: true, width: 80, fixed: 'right' }
]
export const auEquipmentTableRules = [
  { label: '器材名称', prop: 'name', showOverflowTooltip: true },
  { label: '品牌', width: 80, prop: 'brand' },
  { label: '型号', width: 80, prop: 'modelNumber', showOverflowTooltip: true },
  { label: '单位', prop: 'unit' }
]
export const inEquipmentTableRules = [
  { label: '器材名称', width: 180, prop: 'equipmentName', showOverflowTooltip: true },
  { label: '品牌', width: 80, prop: 'brand' },
  { label: '型号', width: 150, prop: 'modelNumber', showOverflowTooltip: true },
  //2024-03-07根据需求关闭此表头
  // { label: '是否带序列号', width: 120, prop: 'serialNumberExist' },
  // { label: '序列号', width: 150, prop: 'serialNumber', showOverflowTooltip: true },
  { label: '库存数量', prop: 'storeQuantity', width: 80, slot: true },
  { label: '单位', prop: 'measureUnit', width: 80 }
]
