import dayjs from 'dayjs'
export const tableRules = [
  { label: '类型', prop: 'groupName', width: '180px', showOverflowTooltip: true },
  {
    label: '名称',
    prop: 'name',
    width: 180,
    showOverflowTooltip: true,
    showHeader: true,
    slot: true
  },
  { label: '型号', prop: 'modelNumber', width: 140, showOverflowTooltip: true, showHeader: true },
  { label: '品牌', prop: 'brand', width: 160, showOverflowTooltip: true, showHeader: true },
  { label: '单位', prop: 'unit', width: 140, showHeader: true, showHeader: true },
  { label: '在库库存', prop: 'canUsedQuantity', width: 140, showHeader: true, showHeader: true },
  { label: '外协库存', prop: 'cooperateQuantity', width: 120, showHeader: true },
  { label: '总库存', prop: 'storeQuantity', width: 120, showHeader: true },
  { label: '操作', prop: 'operations', width: 80, showHeader: true, fixed: 'right', slot: true }
]
export const otherTableRules = [
  { label: '类型', prop: 'groupName', width: '180px', showOverflowTooltip: true },
  {
    label: '名称',
    prop: 'name',
    width: 180,
    showOverflowTooltip: true,
    showHeader: true,
    slot: true
  },
  { label: '型号', prop: 'modelNumber', width: 140, showOverflowTooltip: true, showHeader: true },
  { label: '品牌', prop: 'brand', width: 160, showOverflowTooltip: true, showHeader: true },
  { label: '单位', prop: 'unit', width: 140, showHeader: true, showHeader: true },

  { label: '库存', prop: 'storeQuantity', width: 120, showHeader: true },
  { label: '操作', prop: 'operations', width: 80, showHeader: true, fixed: 'right', slot: true }
]
export const sparePartsDetailTableRules = [
  { label: '单号', prop: 'orderNo', width: '180px', showOverflowTooltip: true, slot: true },
  { label: '单据类型', prop: 'stockTypeDesc', width: 140, showOverflowTooltip: true, showHeader: true },
  { label: '类型', prop: 'flowTypeDesc', width: 160, showOverflowTooltip: true, showHeader: true },
  { label: '数量', prop: 'changeQuantity', width: 140, showHeader: true },
  { label: '业务发起人', prop: 'creatorName', width: 120, showHeader: true },
  {
    label: '发起时间',
    prop: 'createTime',
    width: 120,
    showHeader: true,
    render: (row) => {
      return dayjs(+row).format('YYYY-MM-DD HH:mm:ss')
    }
  },
  { label: '操作', prop: 'operations', width: 80, showHeader: true, fixed: 'right', slot: true }
]
