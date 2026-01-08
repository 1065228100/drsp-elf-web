///**************  工程单  **************/
import ApiOrder from '@/apis/order'
//表格表头
export const subItemTableRules = [
  { label: '工程单号', prop: 'orderNo', width: 180, fixed: 'left', slot: true, disabeldSetHeader: true },
  { label: '站点名称', prop: 'providerName', width: 120, setHeader: true },
  { label: '工程师', prop: 'engineerNames', width: 120, setHeader: true },
  { label: '工程阶段', prop: 'stageName', width: 160, setHeader: true },
  { label: '工程事项', prop: 'taskTypeName', width: 200, showOverflowTooltip: true, setHeader: true },
  { label: '优先级', prop: 'priorityLevelDesc', width: 120, setHeader: true },
  { label: '网点名称', prop: 'customerName', width: 200, showOverflowTooltip: true, setHeader: true },
  { label: '工单状态', prop: 'statusDesc', slot: true, width: 120, setHeader: true },
  { label: '接单时间', prop: 'acceptedTimeDesc', width: 160, setHeader: true },
  { label: '完工时间', prop: 'finishTimeDesc', width: 160, setHeader: true },
  { label: '审核时间', prop: 'approveTimeDesc', width: 160, setHeader: true },
  { label: '创建时间', prop: 'createTimeDesc', width: 160, setHeader: true }
]
// 工程服务-工程项目详情表格表头
export const engineeringServicesTableRules = [
  { label: '工程单号', prop: 'orderNo', width: 180, fixed: 'left', slot: true, disabeldSetHeader: true },
  { label: '服务商', prop: 'tenantName', width: 180, setHeader: true },
  { label: '服务站点', prop: 'providerName', width: 120, setHeader: true },
  { label: '工程师', prop: 'engineerNames', width: 120, setHeader: true },
  { label: '工程阶段', prop: 'stageName', width: 160, setHeader: true },
  { label: '工程事项', prop: 'taskTypeName', width: 200, showOverflowTooltip: true, setHeader: true },
  { label: '工单状态', prop: 'statusDesc', slot: true, width: 120, setHeader: true },
  { label: '接单时间', prop: 'acceptedTimeDesc', width: 160, setHeader: true },
  { label: '完工时间', prop: 'finishTimeDesc', width: 160, setHeader: true },
  { label: '审核时间', prop: 'approveTimeDesc', width: 160, setHeader: true },
  { label: '创建时间', prop: 'createTimeDesc', width: 160, setHeader: true }
]
//表格表头
export const itemTableRules = [
  { label: '工程编号', prop: 'orderNo', width: 180, fixed: 'left', slot: true, disabeldSetHeader: true },
  { label: '工程名称', prop: 'name', width: 120, setHeader: true },
  { label: '工程负责人', prop: 'projectOwnerUserNames', width: 160, setHeader: true },
  { label: '网点名称', prop: 'customerName', width: 200, showOverflowTooltip: true, setHeader: true },
  { label: '站点名称', prop: 'providerName', width: 120, setHeader: true },
  { label: '工程类型', prop: 'projectTypeName', width: 120, setHeader: true },
  { label: '工单进度', prop: 'progressDesc', slot: true, width: 120, setHeader: true },
  { label: '工程单数', prop: 'orderNum', slot: true, width: 120, setHeader: true },
  { label: '工程状态', prop: 'statusDesc', slot: true, width: 120, setHeader: true },
  { label: '修订状态', prop: 'extStatusDesc', width: 120, setHeader: true },
  {
    label: '是否收费',
    prop: 'settledNeedDesc',
    showHeader: true,
    width: 130,

    showHeader: true
  },
  { label: '是否外包', prop: 'outsourceFlagDesc', width: 160, setHeader: true },
  // { label: '审核时间', prop: 'approveTimeDesc', width: 160, setHeader: true },
  { label: '创建时间', prop: 'createTimeDesc', width: 160, setHeader: true },
  { label: '完成时间', prop: 'finishTimeDesc', width: 160, setHeader: true },
  { label: '审核时间', prop: 'approveTimeDesc', width: 160, setHeader: true }
]
//新增工程单的表单规则
export const addOrderFormRules = {
  providerId: [{ required: true, message: '请选择服务站点', trigger: 'change' }],
  maintainPlanId: [{ required: true, message: '请选择巡检任务', trigger: 'change' }],
  sCustomerId: [{ required: true, message: '请选择网点', trigger: 'change' }],
  planTime: [{ required: true, message: ' ', trigger: 'change' }],
  address: [{ required: true, message: ' ', trigger: 'change' }]
}
//工程单 - 是否需要信息化结算列表
export const settledNeedList = [
  { key: '需要结算', label: '收费' },
  { key: '不需要结算', label: '免费' }
]
//工程单-排序筛选列表
export const orderFilterTimes = [
  // { key: 3, label: '计划开始时间' },
  // { key: 4, label: '计划完工时间' },
  { key: 6, label: '按创建时间' },
  { key: 7, label: '按接单时间' },
  { key: 8, label: '按完工时间' },
  { key: 10, label: '按审核时间' }
]

//0:商户创建 1:服务商创建2巡检建单 3视频诊断建单
export const origins = {
  customer: { label: '商户创建', prop: 0 },
  provider: { label: '服务商创建', prop: 1 },
  inspect: { label: '巡检建单', prop: 2 },
  video: { label: '视频诊断建单', prop: 3 },
  wechat: { label: '微信创建', prop: 4 }
}
export const originList = Object.keys(origins).map((key) => origins[key])
export const orderPriorityList = [
  { key: 'NORMAL', label: '一般', color: 'blue' },
  { key: 'HIGH', label: '重要', color: '#8400FF' },
  { key: 'URGENT', label: '紧急', color: 'red' }
]
export const responseStatusList = [
  { key: 0, label: '正常' },
  { key: 1, label: '超时' }
]

//公共取消接口 orderNo订单编号,memo备注
export const orderCancel = async (that, orderNo, callBack) => {
  try {
    await that.$confirm('是否取消订单', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    await ApiOrder.orderPublicCancel({ orderNo })
    that.$message.success('订单取消成功')
    callBack()
  } catch (err) {
    err.errMsg && that.$message.error(err.errMsg)
  }
}
//公共作废接口 orderNo订单编号,memo备注
export const orderDiscard = async (that, orderNo, callBack) => {
  try {
    await that.$confirm('是否作废该订单', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    await ApiOrder.orderPublicDiscard({ orderNo })
    that.$message.success('订单作废成功')
    callBack()
  } catch (err) {
    err.errMsg && that.$message.error(err.errMsg)
  }
}
//公共退回接口 orderNo订单编号,memo备注
export const orderBack = async (that, orderNo, callBack) => {
  try {
    await that.$confirm('是否退回该订单?', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    await ApiOrder.orderPublicRevoke({ orderNo })
    that.$message.success('订单退回成功')
    callBack()
  } catch (err) {
    if (err.errCode === 3909) {
      that.$confirm('该施工单已结算/结算中，当前无法退回！', '提示', {
        type: 'warning'
      })
    } else {
      err.errMsg && that.$message.error(err.errMsg)
    }
  }
}

export const keyToLabel = (k, a) => {
  const _a = a.find((i) => i.key == k)
  return _a ? _a.label : '--'
}
export const keyToKey = (k, a, _k) => {
  const _a = a.find((i) => i.key == k)
  return _a ? _a[_k] : '--'
}
