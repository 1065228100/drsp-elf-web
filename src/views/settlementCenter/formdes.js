// 结算模板管理表格
export const SettlementTemplateManagementTableRules = [
  { label: '模板编号', width: 180, prop: 'number', setHeader: true, disabeldSetHeader: true, fixed: 'left' },
  { label: '模板名称', width: 180, prop: 'name', setHeader: true, fixed: 'left', slot: true, disabeldSetHeader: true },
  { label: '适用客户商', width: 160, prop: 'customerTenantName', setHeader: true, showOverflowTooltip: true },
  { label: '机构范围', width: 160, prop: 'customerOrgName', setHeader: true },
  { label: '默认设置', prop: 'defaulted', width: 100, slot: true, setHeader: true },
  { label: '创建人员', width: 120, prop: 'createdBy', setHeader: true },
  { label: '创建服务站点', width: 260, prop: 'orgName', setHeader: true, slot: true },
  { label: '备注', prop: 'memo', width: 150, showOverflowTooltip: true, setHeader: true },
  { label: '状态', prop: 'state', slot: true, width: 120, setHeader: true },
  { label: '操作', prop: 'operation', slot: true, width: '100px', fixed: 'right', setHeader: true }
]

// 结算模板管理表单规则
export const SettlementTemplateManagementRules = {
  name: [
    { required: true, message: '请输入结算模板名称', trigger: 'blur' },
    { min: 2, max: 30, message: '结算模板名称长度限制2~30个字符', trigger: 'blur' }
  ],
  customerTenantId: [{ required: true, message: '请选择适用客户商', trigger: 'change' }],
  contractCustomer: [{ required: true, message: '请选择客户商机构范围', trigger: 'change' }],
  providerIds: [{ required: true, message: '请选择适用辖内服务站点', trigger: 'change' }]
  // desc: [{ required: true, message: '请输入备注', trigger: 'blur' }]
}
