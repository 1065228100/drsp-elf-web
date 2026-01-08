export const tableRules = [
  // { label: '货品ID', prop: 'id', width: '180px', showOverflowTooltip: true },
  { label: '货品类型名称', prop: 'groupName', width: '180px', showOverflowTooltip: true },
  { label: '货品名称', prop: 'name', width: '180px', showOverflowTooltip: true },
  {
    label: '货品型号',
    prop: 'modelNumber',
    width: 180,
    showOverflowTooltip: true,
    showHeader: true
  },
  { label: '货品品牌', prop: 'brand', width: 140, showOverflowTooltip: true, showHeader: true },
  { label: '单位', prop: 'unit', width: 160, showOverflowTooltip: true, showHeader: true },
  {
    label: '序列号',
    prop: 'serialFlag',
    width: 160,
    showOverflowTooltip: true,
    showHeader: true,
    render: (val) => (val ? '是' : '否')
  },
  { label: '启用状态', prop: 'enableStatus', width: 140, slot: true, showHeader: true, showHeader: true },
  { label: '备注', prop: 'memo', width: 120, showHeader: true },
  { label: '缩略图', prop: 'previewUrl', width: 120, showHeader: true, slot: true },
  { label: '常用项目', prop: 'projectIds', width: 180, showHeader: true, slot: true, showOverflowTooltip: true },
  { label: '安全库存', prop: 'safetyStockQuantity', width: 120, showHeader: true },

  // { label: '货品类型', prop: 'groupName', width: 140, showHeader: true, showHeader: true },
  // { label: '项目供给方式', prop: 'supplyMode', width: 120, showHeader: true },
  // { label: '结算价格', prop: 'settleUnitPrice', width: 120, showHeader: true },
  // 绩效模式
  {
    label: '绩效模式',
    prop: 'performanceType',
    width: 120,
    showHeader: true,
    render: (val) => (val == 0 ? '类型' : '产品')
  },
  { label: '安装绩效值', prop: 'performanceScore', width: 120, showHeader: true },
  // { label: '采购供应商', prop: 'purchaseSupplier', showHeader: true, width: 130, showHeader: true },
  // { label: '采购成本', prop: 'purchaseUnitPrice', showHeader: true, width: 130, showHeader: true },

  { label: '操作', prop: 'operations', width: 80, showHeader: true, fixed: 'right', slot: true }
]
