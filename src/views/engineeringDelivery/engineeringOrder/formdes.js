/*
 * @Descripttion:
 * @Author: hehua
 * @Date: 2024-07-04 17:25:56
 * @LastEditors: hehua
 * @LastEditTime: 2024-07-25 20:02:50
 */
///**************  全部工程单  **************/
// 工单优先级
export const orderPriorityList = [
  { key: 'NORMAL', label: '一般', color: 'blue' },
  { key: 'HIGH', label: '重要', color: '#8400FF' },
  { key: 'URGENT', label: '紧急', color: 'red' }
]
//巡检单-表格表头
export const orderFormRules = [
  { label: '工程单号', prop: 'orderNo', width: 180, fixed: 'left', slot: true, disabeldSetHeader: true },
  { label: '网点名称', prop: 'customerName', width: 200, showOverflowTooltip: true, setHeader: true },
  { label: '工单优先级', prop: 'priorityLevelDesc', width: 120, setHeader: true },
  { label: '工单状态', prop: 'statusDesc', slot: true, width: 120, setHeader: true },
  { label: '修订状态', prop: 'extStatusDesc', showHeader: true, width: 130 },
  {
    label: '是否收费',
    prop: 'settledNeedDesc',
    showHeader: true,
    width: 130
  },
  { label: '签到方式', prop: 'signTypeDesc', showHeader: true, width: 130 },
  { label: '签到时间', prop: 'reachTimeDesc', showHeader: true, width: 160 },
  { label: '完工签到', prop: 'finishSignTypeDesc', showHeader: true, width: 130 },

  { label: '响应状态', prop: 'responseStatus', slot: true, width: 120, render: (val) => val || '--', setHeader: true },
  { label: '响应处理人', prop: 'responseHandleUserNames', width: 160, setHeader: true },
  { label: '服务站点', prop: 'providerName', width: 200, showOverflowTooltip: true, setHeader: true },
  { label: '工程师', prop: 'engineerNames', width: 200, setHeader: true },
  { label: '工程名称', prop: 'projectName', width: 200, setHeader: true },
  { label: '工程类型', prop: 'projectTypeName', width: 150, setHeader: true },
  { label: '所属工程阶段', prop: 'stageName', width: 150, setHeader: true },
  { label: '工程负责人', prop: 'projectOwnerUserNames', width: 120, setHeader: true },
  { label: '工程状态', prop: 'projectStatusDesc', width: 120, setHeader: true },

  { label: '预约上门时间', prop: 'visitTimeDesc', width: 160, setHeader: true },
  { label: '接单时间', prop: 'acceptedTimeDesc', width: 160, setHeader: true },
  { label: '完工时间', prop: 'finishTimeDesc', width: 160, setHeader: true },
  { label: '审核时间', prop: 'approveTimeDesc', width: 160, setHeader: true },
  { label: '创建时间', prop: 'createTimeDesc', width: 160, setHeader: true }
]
//新增巡检单的表单规则
export const addOrderFormRules = {
  providerId: [{ required: true, message: '请选择服务站点', trigger: 'change' }],
  projectId: [{ required: true, message: '请选择工程', trigger: 'change' }],
  sCustomerId: [{ required: true, message: '请选择网点', trigger: 'change' }],
  stageId: [{ required: true, message: '请选择工单阶段', trigger: 'change' }],
  taskTypeId: [{ required: true, message: '请选择工单事项', trigger: 'change' }],
  visitTime: [{ required: true, message: '请选择预约上门时间', trigger: 'change' }],
  priorityLevel: [{ required: true, message: '请选择工单优先级', trigger: 'change' }],
  contact: [
    { required: true, message: '请输入联系人', trigger: 'change' },
    { min: 2, message: '联系人必须在2-30个字符之间', trigger: 'change' }
  ],
  contactTel: [
    { required: true, message: '请输入联系人电话', trigger: 'change' },
    { pattern: /^1[3-9]\d{9}|\d{3,4}-\d{7,8}$/, message: '联系人电话格式不正确', trigger: 'blur' }
  ],
  contactAddress: [{ required: true, message: '请选择工作地址', trigger: 'change' }]
}
//巡检单-表格表头
export const taskInspectionOrderFormRules = [
  { label: '巡检单号', prop: 'orderNo', width: 180, fixed: 'left', slot: true, disabeldSetHeader: true },
  { label: '服务站点', prop: 'providerName', width: 200, showOverflowTooltip: true, setHeader: true },
  { label: '工程师', prop: 'engineerNames', width: 200, setHeader: true },
  { label: '网点名称', prop: 'childCustomerName', width: 200, showOverflowTooltip: true, setHeader: true },
  { label: '工单状态', prop: 'status', slot: true, width: 120, setHeader: true },
  { label: '响应状态', prop: 'responseStatus', slot: true, width: 120, setHeader: true },
  { label: '响应处理人', prop: 'responseHandleUserNames', width: 160, setHeader: true },
  { label: '任务名称', prop: 'taskName', width: 200, setHeader: true },
  { label: '接单时间', prop: 'acceptedTimeDesc', width: 160, setHeader: true },
  { label: '完工时间', prop: 'finishTimeDesc', width: 160, setHeader: true },
  { label: '审核时间', prop: 'approveTimeDesc', width: 160, setHeader: true },
  { label: '创建时间', prop: 'createTimeDesc', width: 160, setHeader: true }
]
//巡检单 - 是否需要信息化结算列表
export const settledNeedList = [
  { key: '需要结算', label: '收费' },
  { key: '不需要结算', label: '免费' }
]
//巡检单-排序筛选列表
export const inspectionFilterTimes = [
  { key: 6, label: '按创建时间' },
  { key: 7, label: '按接单时间' },
  { key: 3, label: '按开始时间' },
  { key: 4, label: '按结束时间' },
  { key: 11, label: '按签到时间' },
  { key: 8, label: '按完工时间' },
  { key: 10, label: '按审核时间' }
]
export const responseStatusList = [
  { key: 0, label: '正常' },
  { key: 1, label: '超时' }
]
export const signTypeList = [
  { key: '现场签到', label: '现场签到' },
  { key: '异地签到', label: '异地签到' }
]

export const keyToLabel = (k, a) => {
  const _a = a.find((i) => i.key == k)
  return _a ? _a.label : '--'
}
