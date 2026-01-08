// 维修工程结算表格
export const MaintenanceProjectSettlementTableRule = [
  {
    label: '工单号',
    width: 180,
    prop: 'orderNo',
    slot: true,
    setHeader: true,
    disabeldSetHeader: true,
    fixed: 'left'
  },
  { label: '结算金额', width: 120, prop: 'amount', setHeader: true, slot: true, disabeldSetHeader: true },
  { label: '状态', width: 120, prop: 'statusDesc', setHeader: true, slot: true },
  { label: '客户商名称', width: 180, prop: 'customerTenantName', setHeader: true },
  { label: '网点名称', prop: 'customerName', width: 180, setHeader: true },
  { label: '联系人', width: 120, prop: 'contact', setHeader: true },
  { label: '服务站点', width: 130, prop: 'providerName', setHeader: true },
  { label: '工程师', width: 120, prop: 'engineerName', setHeader: true },
  { label: '服务场景', width: 120, prop: 'sceneName', setHeader: true },
  { label: '服务概要', width: 150, prop: 'serviceOverview', setHeader: true, showOverflowTooltip: true },
  { label: '信息化', width: 120, prop: 'syncStatusDesc', setHeader: true, slot: true },
  { label: '创建时间', width: 120, prop: 'orderCreateTime', slot: true, setHeader: true },
  { label: '完工时间', width: 120, prop: 'orderFinishTime', slot: true, setHeader: true },
  { label: '审核时间', width: 120, prop: 'orderApproveTime', slot: true, setHeader: true },
  { label: '操作', prop: 'operation', slot: true, width: '100px', fixed: 'right', setHeader: true }
]

export const SettlementInspectionTasksTableRule = [
  {
    label: '巡检任务编号',
    width: 180,
    prop: 'orderNo',
    slot: true,
    setHeader: true,
    disabeldSetHeader: true,
    fixed: 'left'
  },
  { label: '结算金额1', width: 120, prop: 'amount', setHeader: true, slot: true, disabeldSetHeader: true },
  { label: '状态', width: 120, prop: 'statusDesc', setHeader: true, slot: true },
  { label: '客户商名称', width: 180, prop: 'customerTenantName', setHeader: true },
  { label: '网点名称', prop: 'customerName', width: 180, setHeader: true },
  { label: '联系人', width: 120, prop: 'contact', setHeader: true },
  { label: '服务站点', width: 130, prop: 'providerName', setHeader: true },
  { label: '工程师', width: 120, prop: 'engineerName', setHeader: true },
  { label: '服务场景', width: 120, prop: 'sceneName', setHeader: true },
  { label: '服务概要', width: 150, prop: 'serviceOverview', setHeader: true, showOverflowTooltip: true },
  { label: '信息化', width: 120, prop: 'syncStatusDesc', setHeader: true, slot: true },
  { label: '创建时间', width: 120, prop: 'orderCreateTime', slot: true, setHeader: true },
  { label: '完工时间', width: 120, prop: 'orderFinishTime', slot: true, setHeader: true },
  { label: '审核时间', width: 120, prop: 'orderApproveTime', slot: true, setHeader: true },
  { label: '操作', prop: 'operation', slot: true, width: '100px', fixed: 'right', setHeader: true }
]


// 结算模板管理表单规则
export const SettlementTemplateManagementRules = {
  name: [
    { required: true, message: '请输入结算模板名称', trigger: 'blur' },
    { min: 2, max: 30, message: '结算模板名称长度限制2~30个字符', trigger: 'blur' }
  ],
  customerTenantId: [{ required: true, message: '请选择适用客户商', trigger: 'change' }],
  contractCustomer: [{ required: true, message: '请选择客户商机构范围', trigger: 'change' }]
  // desc: [{ required: true, message: '请输入备注', trigger: 'blur' }]
}

export const orderStatus = [
  { value: '', text: '全部' },
  { value: 0, text: '待结算', color: '#6EA3FD' },
  { value: 1, text: '结算中', color: '#548FF5' },
  { value: 2, text: '待核算', color: '#44C8FD' },
  { value: 3, text: '已核算', color: '#1BB5FD' },
  { value: 4, text: '核算退回', color: '#41627F' }
]
