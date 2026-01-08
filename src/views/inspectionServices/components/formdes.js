/*
 * @Descripttion:
 * @Author: hehua
 * @Date: 2024-06-17 18:50:03
 * @LastEditors: hehua
 * @LastEditTime: 2024-06-25 17:09:29
 */
//**************  巡检任务  **************/
//巡检任务列表
export const planTableRules = [
  { label: '任务编号', width: 180, prop: 'orderNo', slot: true, disabeldSetHeader: true },
  { label: '任务名称', width: 200, prop: 'taskName', setHeader: true },
  { label: '项目名称', width: 120, prop: 'maintainName', setHeader: true },
  { label: '巡检周期', width: 160, prop: 'cycle', setHeader: true },
  { label: '任务状态', prop: 'status', width: 100, slot: true, setHeader: true },
  { label: '任务进度', prop: 'progress', slot: true, width: 120, setHeader: true },
  // { label: '合同方', width: 120, prop: 'customerName', setHeader: true },
  // { label: '所属客户商', width: 120, prop: 'customerTenantName', setHeader: true },
  { label: '服务商', width: 120, prop: 'tenantName', setHeader: true },
  { label: '服务站点', width: 120, prop: 'providerName', setHeader: true },
  { label: '巡检内容', prop: 'templateName', slot: true, width: 150, showOverflowTooltip: true, setHeader: true },
  { label: '巡检范围', prop: 'customers', slot: true, width: 120, setHeader: true },
  { label: '巡检起止时间', prop: 'startTime', width: 120, slot: true, setHeader: true },
  { label: '负责站点', width: 120, prop: 'providerName', disabeldSetHeader: true },
  { label: '结束时间', prop: 'finishTimeDesc', width: 120, setHeader: true },
  { label: '发布时间', prop: 'publishTimeDesc', width: 180, setHeader: true },
  { label: '创建时间', prop: 'createTimeDesc', width: 180, setHeader: true }
]
//新增巡检任务的表单规则
export const addTaskRules = {
  maintainId: [{ required: true, message: '请选择项目名称', trigger: 'change' }],
  customerTenantId: [{ required: true, message: '请选择客户商', trigger: 'change' }],
  customerId: [{ required: true, message: '请选择合同方', trigger: 'change' }],
  taskName: [
    { required: true, message: '请输入任务名称', trigger: 'change' },
    { min: 2, max: 30, message: '任务名称长度限制2~30个字符', trigger: 'change' }
  ],
  templateId: [{ required: true, message: '请选择巡检内容', trigger: 'change' }],
  customerIds: [{ required: true, message: '请选择巡检范围', trigger: 'change' }],
  cycle: [{ required: true, message: '请选择巡检周期', trigger: 'change' }],
  planTime: [{ required: true, message: '请选择巡检起止日期', trigger: 'change' }],
  providerId: [{ required: true, message: '请选择服务站点', trigger: 'change' }],
  ownerUserName: [{ required: true, message: '请选择站点负责人', trigger: 'change' }]
}
//巡检服务- 巡检单-表格表头
export const taskInspectionOrderFormRules = [
  { label: '巡检单号', prop: 'orderNo', width: 180, fixed: 'left', slot: true, disabeldSetHeader: true },
  { label: '网点名称', prop: 'childCustomerName', width: 200, showOverflowTooltip: true, setHeader: true },
  { label: '服务商', prop: 'tenantName', width: 200, showOverflowTooltip: true, setHeader: true },
  { label: '服务站点', prop: 'providerName', width: 200, showOverflowTooltip: true, setHeader: true },
  { label: '工程师', prop: 'engineerNames', width: 200, setHeader: true },
  { label: '工单状态', prop: 'status', slot: true, width: 120, setHeader: true },
  { label: '响应状态', prop: 'responseStatus', slot: true, width: 120, setHeader: true },
  { label: '响应处理人', prop: 'responseHandleUserNames', width: 160, setHeader: true },
  { label: '任务名称', prop: 'taskName', width: 200, setHeader: true },
  { label: '接单时间', prop: 'acceptedTimeDesc', width: 160, setHeader: true },
  { label: '完工时间', prop: 'finishTimeDesc', width: 160, setHeader: true },
  { label: '审核时间', prop: 'approveTimeDesc', width: 160, setHeader: true },
  { label: '创建时间', prop: 'createTimeDesc', width: 160, setHeader: true }
]
//巡检单-排序筛选列表
export const inspectionFilterTimes = [
  { key: 6, label: '按创建时间' },
  { key: 7, label: '按接单时间' },
  { key: 8, label: '按完工时间' },
  { key: 10, label: '按审核时间' }
]
//巡检任务的任务状态
export const inspectionTaskStatusMap = {
  0: { key: 0, label: '未发布', color: '#F4A126', tagBack: '#FFFAF0' },
  1: { key: 1, label: '进行中', color: '#0366FF', tagBack: '#ECF4FF' },
  2: { key: 2, label: '已完成', color: '#0EACA1', tagBack: '#E7F5F4' }
}

//巡检单-表格表头
export const inspectionFormRules = [
  { label: '巡检单号', prop: 'orderNo', width: 180, fixed: 'left', slot: true, disabeldSetHeader: true },
  { label: '网点名称', prop: 'childCustomerName', width: 200, showOverflowTooltip: true, setHeader: true },
  { label: '工单状态', prop: 'customerOrderStatusDesc', slot: true, width: 120, setHeader: true },
  {
    label: '是否收费',
    prop: 'settledNeedDesc',
    showHeader: true,
    width: 130,
    showHeader: true
  },
  { label: '签到方式', prop: 'signType', showHeader: true, width: 130, showHeader: true },
  { label: '响应状态', prop: 'responseStatus', slot: true, width: 120, render: (val) => val || '--', setHeader: true },
  { label: '响应处理人', prop: 'responseHandleUserNames', width: 160, setHeader: true },
  { label: '服务商', prop: 'providerName', width: 200, showOverflowTooltip: true, setHeader: true },
  { label: '服务站点', prop: 'providerName', width: 200, showOverflowTooltip: true, setHeader: true },
  { label: '工程师', prop: 'engineerNames', width: 200, setHeader: true },
  { label: '任务名称', prop: 'taskName', width: 200, setHeader: true },
  { label: '巡检周期', prop: 'cycle', width: 150, setHeader: true },
  { label: '任务状态', prop: 'taskStatusDesc', slot: true, width: 120, setHeader: true },
  { label: '项目名称', prop: 'maintainName', width: 200, setHeader: true },
  { label: '接单时间', prop: 'acceptedTimeDesc', width: 160, setHeader: true },
  { label: '完工时间', prop: 'finishTimeDesc', width: 160, setHeader: true },
  { label: '审核时间', prop: 'approveTimeDesc', width: 160, setHeader: true },
  { label: '创建时间', prop: 'createTimeDesc', width: 160, setHeader: true }
]
export const keyToLabel = (k, a) => {
  const _a = a.find((i) => i.key == k)
  return _a ? _a.label : '--'
}
//工程单 - 是否需要信息化结算列表
export const settledNeedList = [
  { key: '需要结算', label: '收费' },
  { key: '不需要结算', label: '免费' }
]
export const inspectionTaskStatusList = Object.values(inspectionTaskStatusMap)
