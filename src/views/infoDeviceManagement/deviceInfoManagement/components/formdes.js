import dayjs from 'dayjs'
export const tableRules = [
  { label: '器材名称', prop: 'equipmentName', width: '180px', showOverflowTooltip: true },
  { prop: 'brand', label: '品牌', width: '140', showOverflowTooltip: true },
  { prop: 'modelNumber', label: '型号', width: '140', showOverflowTooltip: true },
  {
    label: '关联设备类型',
    prop: 'relationGroupName',
    width: 180,
    showOverflowTooltip: true,
    showHeader: true
  },
  { label: '材料类别', prop: 'equipmentCategory', width: 140, showOverflowTooltip: true, showHeader: true },
  { label: '库存数量', prop: 'storeQuantity', width: 160, showOverflowTooltip: true, showHeader: true },
  { label: '采购单价', prop: 'purchaseUnitPrice', width: 140, showHeader: true },
  { label: '报价', prop: 'quotationPrice', width: 140, showHeader: true },

  { label: '项目名称', prop: 'projectName', width: 200, showHeader: true },
  { label: '项目编码', prop: 'projectCode', width: 240, showHeader: true },
  { label: '器材归属', prop: 'owner', width: 140, showHeader: true },
  { label: '供应商', prop: 'supplier', width: 140, showHeader: true },
  { label: '所属部门', prop: 'deptName', width: 200, showHeader: true },

  // 绩效模式
  {
    label: '绩效模式',
    prop: 'performanceType',
    width: 120,
    showHeader: true,
    render: (val) => (val == 0 ? '类型' : '产品')
  },
  { label: '安装绩效值', prop: 'performanceScore', width: 120, showHeader: true },

  { label: '备注', prop: 'memo', width: 120, showHeader: true },

  { label: '操作', prop: 'operations', width: 80, showHeader: true, fixed: 'right', slot: true }
]
// 信息化器材拆分列表 表头
export const splitTableRules = [
  { prop: 'equipmentName', label: '器材名称', width: '180', 'show-overflow-tooltip': true },

  { prop: 'brand', label: '品牌', width: '140', 'show-overflow-tooltip': true },
  { prop: 'modelNumber', label: '型号', width: '140', 'show-overflow-tooltip': true },
  { prop: 'extendedModelNumber', label: '扩展型号', width: '140', 'show-overflow-tooltip': true },
  { prop: 'measureUnit', label: '计量单位', width: '120', 'show-overflow-tooltip': true },
  { prop: 'equipmentCategory', label: '材料类别', width: '140', 'show-overflow-tooltip': true },
  { prop: 'storeQuantity', label: '库存数量', width: '120', 'show-overflow-tooltip': true, sortable: true },
  { prop: 'freezeQuantity', label: '冻结数量', width: '120', 'show-overflow-tooltip': true },
  { prop: 'unApprovedQuantity', label: '未审核数量', width: '120', 'show-overflow-tooltip': true },
  { prop: 'purchaseUnitPrice', label: '采购单价', width: '140', 'show-overflow-tooltip': true, sortable: true },
  { prop: 'quotationPrice', label: '报价', width: '140', 'show-overflow-tooltip': true, sortable: true },

  {
    prop: 'entryStoreDate',
    label: '入库日期',
    width: '160',
    'show-overflow-tooltip': true,
    formatter: (row) => {
      return row.entryStoreDate ? dayjs(+row.entryStoreDate).format('YYYY-MM-DD HH:mm:ss') : '--'
    },
    sortable: true
  },
  { prop: 'projectName', label: '项目名称', width: '200', 'show-overflow-tooltip': true },

  { prop: 'serialNumber', label: '序列号', width: '180', 'show-overflow-tooltip': true },
  {
    prop: 'installStatus',
    label: '安装状态',
    width: '120',
    'show-overflow-tooltip': true
  },
  { prop: 'settledStatus', label: '结算状态', width: '120', 'show-overflow-tooltip': true },
  { prop: 'setStatus', label: '挑拨状态', width: '120', 'show-overflow-tooltip': true },

  { prop: 'owner', label: '器材归属', width: '140', 'show-overflow-tooltip': true },
  { prop: 'supplier', label: '供应商', width: '140', 'show-overflow-tooltip': true },
  { prop: 'deptName', label: '所属部门', width: '180', 'show-overflow-tooltip': true },

  {
    prop: 'createTime',
    label: '创建时间',
    width: '160',
    'show-overflow-tooltip': true,
    formatter: (row) => {
      return row.createTime ? dayjs(+row.createTime).format('YYYY-MM-DD HH:mm:ss') : '--'
    },
    sortable: true
  },
  {
    prop: 'modifyTime',
    label: '更新时间',
    width: '160',
    'show-overflow-tooltip': true,
    formatter: (row) => {
      return row.modifyTime ? dayjs(+row.modifyTime).format('YYYY-MM-DD HH:mm:ss') : '--'
    },
    sortable: true
  },
  { prop: 'entryStoreFormCode', label: '入库单编号', width: '160', 'show-overflow-tooltip': true },
  { prop: 'purchaseFormCode', label: '采购单编号', width: '160', 'show-overflow-tooltip': true },
  { prop: 'backFormCode', label: '退料单编号', width: '160', 'show-overflow-tooltip': true },
  { prop: 'equipmentCode', label: '器材编号', width: '180', 'show-overflow-tooltip': true },
  { prop: 'takeFormCode', label: '领料单编号', width: '160', 'show-overflow-tooltip': true },
  { prop: 'projectCode', label: '项目编码', width: '180', 'show-overflow-tooltip': true },
  { prop: 'deptCode', label: '所属部门编号', width: '160', 'show-overflow-tooltip': true }
]
// 信息化器材使用列表 表头
export const useTableRules = [
  { prop: 'orderNo', label: '工单号', minWidth: '180', 'show-overflow-tooltip': true },
  { prop: 'name', label: '器材名称', minWidth: '180', 'show-overflow-tooltip': true },

  { prop: 'brand', label: '品牌', minWidth: '140', 'show-overflow-tooltip': true },
  { prop: 'modelNumber', label: '型号', minWidth: '140', 'show-overflow-tooltip': true },
  { prop: 'installQuantity', label: '数量', minWidth: '100', 'show-overflow-tooltip': true },
  {
    prop: 'modifyTime',
    label: '修改时间',
    minWidth: '100',
    'show-overflow-tooltip': true,
    formatter: (row) => (row.modifyTime ? dayjs(+row.modifyTime).format('YYYY-MM-DD HH:mm:ss') : '--')
  },
  {
    prop: 'approved',
    label: '审核状态',
    minWidth: '120',
    'show-overflow-tooltip': true,
    formatter: (row) => (row.approved ? '审核通过' : '审核未通过'),
    sortable: true
  },
  {
    prop: 'type',
    label: '来源',
    minWidth: '120',
    'show-overflow-tooltip': true,
    formatter: (row) => (row.type == '1' ? '信息化器材' : row.type == '2' ? '库存器材' : '其他结算器材')
  },
  {
    prop: 'memo',
    label: '备注',
    minWidth: '120',
    'show-overflow-tooltip': true
  }
]
