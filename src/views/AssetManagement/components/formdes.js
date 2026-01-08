import dayjs from 'dayjs'
export const tableRules = [
  {
    label: '固定资产编号',
    prop: 'fixedAssetNum',
    width: 250,
    align: 'left'
  },
  {
    label: '设备名称',
    prop: 'deviceName',
    width: 150,
    align: 'left'
  },
  {
    label: '操作类型',
    prop: 'subTypeName',
    width: 200,
    align: 'left'
  },
  {
    label: '型号规格',
    prop: 'specification',
    width: 120,
    align: 'left'
  },
  {
    label: '操作时间',
    prop: 'outInTime',
    width: 220,
    align: 'left',
    render: (val) => {
      return val ? dayjs(+val).format('YYYY-MM-DD HH:mm:ss') : '---'
    }
  },
  {
    label: '所在库房',
    prop: 'warehouseName',
    width: 150,
    align: 'left'
  },
  {
    label: '所属机构',
    prop: 'customerOrgName',
    width: 150,
    align: 'left'
  },

  {
    label: '操作',
    prop: 'operations',
    width: 120,
    align: 'left',
    fixed: 'right',
    slot: true
  }
]
