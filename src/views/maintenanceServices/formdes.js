import Utils from '@/utils'
import dayjs from 'dayjs'
import { phoneValidator } from '@/utils/validators'
import { OrderDueStatus, OrderDueStatusList, RepairOrderStatus } from '@/config/enums'
import { positiveNumberValidator } from '@/utils/validators'
import ApiOrder from '@/apis/order'
///**************  维修单  **************/
export const repairTableRules = [
  { label: '维修单号', prop: 'orderNo', width: '180px', fixed: 'left', slot: true, disabeldSetHeader: true },
  { label: '服务站点', prop: 'providerName', width: 120 },
  { label: '工程师', prop: 'engineerNames', width: 120 },
  { label: '客户名称', prop: 'customerName', width: 160 },
  { label: '工单优先级', prop: 'priorityLevelDesc', slot: true, width: 120 },
  { label: '工单状态', prop: 'statusDesc', slot: true, width: 120 },
  { label: '响应状态', prop: 'responseStatus', width: 120, slot: true },
  { label: '响应处理人', prop: 'responseHandleUserNames', width: 160 },
  { label: '设备名称', prop: 'deviceAliasName', width: 120 },
  { label: '设备类型', prop: 'deviceName', width: 160 },
  { label: '故障类型', prop: 'desc', width: 120, width: 160 },
  { label: '工单来源', prop: 'sourceDesc', width: 120 },
  { label: '预约时间', prop: 'visitTimeDesc', width: 160 },
  { label: '接单时间', prop: 'acceptedTimeDesc', width: 160 },
  { label: '完工时间', prop: 'finishTimeDesc', width: 160 },
  { label: '审核时间', prop: 'approveTimeDesc', width: 160 },
  { label: '创建时间', prop: 'createTimeDesc', width: 160 }
]
export const repairFilterList = [
  { key: 6, label: '按创建时间' },
  { key: 7, label: '按接单时间' },
  { key: 5, label: '按预约上门时间' },
  { key: 8, label: '按完工时间' },
  { key: 10, label: '按审核时间' }
]
///**************  end  **************/

///**************  巡检单  **************/
//巡检单-表格表头
export const inspectionFormRules = [
  { label: '巡检单号', prop: 'orderNo', width: 180, fixed: 'left', slot: true, disabeldSetHeader: true },
  { label: '服务站点', prop: 'providerName', width: 200, showOverflowTooltip: true, setHeader: true },
  { label: '工程师', prop: 'engineerNames', width: 200, setHeader: true },
  { label: '客户名称', prop: 'childCustomerName', width: 200, setHeader: true },
  { label: '工单状态', prop: 'statusDesc', slot: true, width: 120, setHeader: true },
  { label: '响应状态', prop: 'responseStatus', slot: true, width: 120, setHeader: true },
  { label: '响应处理人', prop: 'responseHandleUserNames', width: 160, setHeader: true },
  { label: '项目名称', prop: 'projectName', width: 200, setHeader: true },
  { label: '巡检类型', prop: 'projectTypeName', width: 120, setHeader: true },
  { label: '巡检周期', prop: 'cycle', width: 150, setHeader: true },
  { label: '项目状态', prop: 'projectStatusDesc', width: 120, setHeader: true },
  { label: '任务状态', prop: 'taskStatus', width: 120, setHeader: true },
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
export const inspectionCreateFormRules = {
  providerId: [{ required: true, message: '请选择服务站点' }],
  chargeUserNo: [{ required: true, message: '请选择负责人' }],
  maintainId: [{ required: true, message: '请选择巡检项目' }],
  frequency: [{ required: true, message: '请选择巡检类型' }],
  cycle: [{ required: true, message: '请选择巡检周期' }],
  planTime: [{ required: true, message: '请选择巡检时间' }]
}
export const inspectionCreateTableRules = [
  { label: '客户名称', prop: 'name' },
  { label: '联系人', prop: 'contact' },
  { label: '联系电话', prop: 'contactTel' },
  { label: '是否发布', prop: 'execute', slot: true },
  { label: '状态', prop: 'finished', slot: true },
  { label: '地址', prop: 'address', slot: true },
  { label: '操作', slot: true, prop: 'operation', width: '150px' }
]
export const inspectionCreateContactFormRules = {
  contact: [{ required: true, message: '请选择联系人' }],
  contactTel: [{ required: true, validator: phoneValidator }]
}
///**************  end  **************/

///**************  事项单  **************/
//事项单-表格表头
export const itemTableRules = [
  { label: '事项单号', prop: 'orderNo', width: 160, fixed: 'left', slot: true, disabeldSetHeader: true },
  { label: '服务站点', prop: 'providerName', width: 120, setHeader: true },
  { label: '工程师', prop: 'engineerNames', width: 160, setHeader: true },
  { label: '工单优先级', prop: 'priorityLevelDesc', slot: true, width: 120, setHeader: true },
  { label: '工单状态', prop: 'statusDesc', slot: true, width: 120, setHeader: true },
  { label: '响应状态', prop: 'responseStatus', width: 120, slot: true, setHeader: true },
  { label: '响应处理人', prop: 'responseHandleUserNames', width: 160, setHeader: true },
  { label: '事项名称', prop: 'name', width: '140px', setHeader: true },
  { label: '事项类型', prop: 'typeName', setHeader: true },
  { label: '开始时间', prop: 'startTimeDesc', width: 160, setHeader: true },
  { label: '结束时间', prop: 'endTimeDesc', width: 160, setHeader: true },
  { label: '接单时间', prop: 'acceptedTimeDesc', width: 160, setHeader: true },
  { label: '完工时间', prop: 'finishTimeDesc', width: 160, setHeader: true },
  { label: '审核时间', prop: 'approveTimeDesc', width: 160, setHeader: true },
  { label: '创建时间', prop: 'createTimeDesc', width: 160, setHeader: true }
]
//事项单-排序筛选列表
export const itemFilterTimes = [
  { key: 3, label: '计划开始时间' },
  { key: 4, label: '计划完工时间' },
  { key: 6, label: '按创建时间' },
  { key: 7, label: '按接单时间' },
  { key: 8, label: '按完工时间' },
  { key: 10, label: '按审核时间' }
]
///**************  end  **************/

///**************  工程单  **************/
export const engineeringtableRules = [
  { label: '工程单号', prop: 'orderNo', width: '180px', fixed: 'left', slot: true, disabeldSetHeader: true },
  { label: '服务站点', prop: 'providerName', width: 120, setHeader: true },
  { label: '工程师', prop: 'engineerNames', width: 120, showOverflowTooltip: true, setHeader: true },
  { label: '客户名称', prop: 'customerName', width: 160, setHeader: true },
  { label: '工单优先级', prop: 'priorityLevelDesc', slot: true, width: 120, setHeader: true },
  { label: '工单状态', prop: 'statusDesc', width: 120, slot: true, setHeader: true },
  { label: '响应状态', prop: 'responseStatus', width: 120, slot: true, setHeader: true },
  { label: '响应处理人', prop: 'responseHandleUserNames', width: 160, setHeader: true },
  { label: '工程单名称', prop: 'name', width: 160, setHeader: true },
  { label: '负责人', prop: 'ownerUserName', width: 120, setHeader: true },
  { label: '项目名称', prop: 'projectName', width: 120, setHeader: true },
  { label: '项目类型', prop: 'projectTypeName', width: 120, setHeader: true },
  { label: '项目状态', prop: 'projectStatusDesc', width: 120, slot: true, setHeader: true },
  { label: '接单时间', prop: 'acceptedTimeDesc', width: 160, setHeader: true },
  { label: '完工时间', prop: 'finishTimeDesc', width: 160, setHeader: true },
  { label: '审核时间', prop: 'approveTimeDesc', width: 160, setHeader: true },
  { label: '创建时间', prop: 'createTimeDesc', width: 160, setHeader: true }
]
export const engineeringFilterTimes = [
  { key: 6, label: '按创建时间' },
  { key: 7, label: '按接单时间' },
  { key: 8, label: '按完工时间' },
  { key: 10, label: '按审核时间' }
]
export const perojectTypeList = [
  { key: 1, label: '新建网点类' },
  { key: 2, label: '原址改造类' }
]
export const projectStatusList = [
  { key: 'UNDER_CONSTRUCTION', label: '施工中' },
  { key: 'READY_APPROVE', label: '待审核' },
  { key: 'FINISH', label: '已完工' },
  { key: 'CLOSE', label: '已关单' }
]
///工程单创建表单
export const engineeringFormRules = {
  name: [{ required: true, message: '请输入工程单名称' }],
  type: [{ required: true, message: '请选择工单任务' }],
  priorityLevel: [{ required: true, message: '请选择工单优先级' }],
  projectId: [{ required: true, message: '请选择工程单所属项目' }],
  projectTypeName: [{ required: true, message: '请选择项目类型' }],
  innerPrice: [{ required: true, validator: positiveNumberValidator }],
  description: [{ required: false }],
  customerName: [{ required: true, message: '请选择客户' }],
  contact: [{ required: true, message: '请输入客户联系人' }],
  contactTel: [{ required: true, message: '请输入客户联系电话' }],
  contactAddress: [{ required: true, message: '请输入客户详细地址' }],
  detailAddress: [{ required: true, message: '请输入详细地址' }],
  providerId: [{ required: true, message: '请选择服务站点' }],
  ownerUserNo: [{ required: true, message: '请选择服务站负责人' }]
}
///**************  end  **************/

///**************  公共  **************/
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
//巡检项目退回 - 特殊的退回
export const maintainOrderBack = async (that, id, callBack) => {
  try {
    await that.$confirm('确认退回该项目？', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    await ApiOrder.orderMaintainRevoke({ id })
    that.$message.success('项目退回成功')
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
///**************  end  **************/
