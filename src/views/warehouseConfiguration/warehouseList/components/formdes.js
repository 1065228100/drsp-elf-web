export const tableRules = [
  { label: '仓库编号', prop: 'warehouseCode', width: '180px', showOverflowTooltip: true, slot: true },
  {
    label: '仓库名称',
    prop: 'warehouseName',
    width: 180,
    showOverflowTooltip: true,
    showHeader: true
  },
  { label: '所属机构', prop: 'orgName', width: 140, showOverflowTooltip: true, showHeader: true },
  { label: '服务场景', prop: 'sceneName', width: 160, showOverflowTooltip: true, showHeader: true },
  { label: '负责角色', prop: 'roleName', width: 140, showHeader: true, showHeader: true },
  { label: '收货联系人', prop: 'contact', width: 140, showHeader: true, showHeader: true },
  { label: '收货人电话', prop: 'contactTel', width: 120, showHeader: true },
  { label: '收货地址', prop: 'contactAddress', width: 280, showHeader: true, showOverflowTooltip: true },
  { label: '备注说明', prop: 'memo', width: 120, showHeader: true },

  { label: '操作', prop: 'operations', width: 80, showHeader: true, fixed: 'right', slot: true }
]
