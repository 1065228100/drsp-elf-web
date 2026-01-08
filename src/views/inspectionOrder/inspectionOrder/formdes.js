///**************  巡检单  **************/
import ApiOrder from '@/apis/order'
//巡检单-表格表头
export const inspectionFormRules = [
  { label: '巡检单号', prop: 'orderNo', width: 180, fixed: 'left', slot: true, disabeldSetHeader: true },
  { label: '网点名称', prop: 'childCustomerName', width: 200, showOverflowTooltip: true, setHeader: true },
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
  { label: '任务名称', prop: 'taskName', width: 200, setHeader: true },
  { label: '巡检周期', prop: 'cycle', width: 150, setHeader: true },
  { label: '任务状态', prop: 'taskStatusDesc', slot: true, width: 120, setHeader: true },
  { label: '项目名称', prop: 'maintainName', width: 200, setHeader: true },
  { label: '接单时间', prop: 'acceptedTimeDesc', width: 160, setHeader: true },
  { label: '完工时间', prop: 'finishTimeDesc', width: 160, setHeader: true },
  { label: '审核时间', prop: 'approveTimeDesc', width: 160, setHeader: true },
  { label: '创建时间', prop: 'createTimeDesc', width: 160, setHeader: true }
]
//新增巡检单的表单规则
export const addOrderFormRules = {
  providerId: [{ required: true, message: '请选择服务站点', trigger: 'change' }],
  maintainPlanId: [{ required: true, message: '请选择巡检任务', trigger: 'change' }],
  sCustomerId: [{ required: true, message: '请选择网点', trigger: 'change' }],
  planTime: [{ required: true, message: ' ', trigger: 'change' }],
  address: [{ required: true, message: ' ', trigger: 'change' }]
}
//巡检单-表格表头（注意：此配置已废弃，inspectionOrderList.vue 已改用 el-table）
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
export const signTypeList = [
  { key: '现场签到', label: '现场签到' },
  { key: '异地签到', label: '异地签到' }
]
//巡检单-排序筛选列表
export const inspectionFilterTimes = [
  { key: 6, label: '按创建时间' },
  { key: 7, label: '按接单时间' },
  { key: 11, label: '按签到时间' },
  { key: 8, label: '按完工时间' },
  { key: 10, label: '按审核时间' }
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
