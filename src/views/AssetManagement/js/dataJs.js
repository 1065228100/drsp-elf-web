export const manufacturerTableRules = [
  { label: '制造商名称', prop: 'manufacturerName', width: 200, showOverflowTooltip: true, disabeldSetHeader: true },
  { label: '联系人', prop: 'contact', width: 100, showOverflowTooltip: true, setHeader: true },
  { label: '联系方式', prop: 'contactTel', width: 150, showOverflowTooltip: true, setHeader: true },
  { label: '收货地址', prop: 'deliveryAddress', width: 300, showOverflowTooltip: true, showHeader: true },
  { label: '操作', prop: 'operation', slot: true, width: 100, fixed: 'right', setHeader: true }
]

export const productTableRules = [
  { label: '产品类型', prop: 'productName', width: 200, showOverflowTooltip: true, disabeldSetHeader: true },
  { label: '所属资产类型', prop: 'assetTypeName', width: 200, showOverflowTooltip: true, setHeader: true },
  { label: '保质期', prop: 'shelfLifeYear', width: 100, showOverflowTooltip: true, setHeader: true },
  { label: '报废年限', prop: 'scrapLifeYear', width: 100, showOverflowTooltip: true, setHeader: true },
  { label: '操作', prop: 'operation', slot: true, width: 100, fixed: 'right', setHeader: true }
]

export const assetTypeMap = {
  TECHNICAL_DEFENSE_EQUIPMENT: { key: 'TECHNICAL_DEFENSE_EQUIPMENT', label: '技防设备' }
}
export const assetTypeList = Object.values(assetTypeMap)
