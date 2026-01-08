import dayjs from 'dayjs'
export const tableRules = [
  {
    label: '出入库单号',
    prop: 'orderNo',
    width: '180px',
    showOverflowTooltip: true,
    slot: true
  },
  {
    label: '出入库仓库',
    prop: 'warehouseName',
    width: 180,
    showOverflowTooltip: true,
    showHeader: true
  },
  {
    label: '仓库所属机构',
    prop: 'customerName',
    width: 140,
    showOverflowTooltip: true,
    showHeader: true
  },
  {
    label: '出入库类型',
    prop: 'flowType',
    width: 160,
    showOverflowTooltip: true,
    showHeader: true,
    render: (row) => {
      const map = {
        PURCHASE_IN: '采购入库',
        REUSE_IN: '利旧入库',
        INVENTORY_IN: '盘点入库',
        NORMAL_OUT: '正常出库',
        LOSS_OUT: '损耗出库',
        INVENTORY_OUT: '盘点出库'
      }
      return map[row] || row
    }
  },
  {
    label: '出库产品|备件数',
    prop: 'storeQuantity',
    width: 140,
    showHeader: true,
    slot: true
  },
  {
    label: '出入库日期',
    prop: 'createTime',
    width: 140,
    showHeader: true,
    render: (val) => {
      return val ? dayjs(+val).format('YYYY-MM-DD') : '--'
    }
  },
  {
    label: '操作人员',
    prop: 'creatorName',
    width: 120,
    showHeader: true
  },
  {
    label: '出入库备注',
    prop: 'memo',
    width: 120,
    showHeader: true
  },
  {
    label: '操作',
    prop: 'operations',
    width: 80,
    showHeader: true,
    fixed: 'right',
    slot: true
  }
]
