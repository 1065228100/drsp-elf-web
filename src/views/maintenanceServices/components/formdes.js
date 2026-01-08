import { phoneValidator } from '@/utils/validators'
import { positiveNumberValidator } from '@/utils/validators'
import ApiOrder from '@/apis/order'
///**************  维修单  **************/
export const repairTableRules = [
  {
    label: '维修单号',
    prop: 'orderNo',
    width: '180px',
    fixed: 'left',
    slot: true,
    showHeader: true,
    disabeldSetHeader: true
  },
  { label: '报修机构', prop: 'customerName', width: 200, showHeader: true },
  { label: '报修人', prop: 'creatorName', width: 130, slot: true, showHeader: true },
  { label: '联系人', prop: 'contact', width: 130, slot: true, showHeader: true },
  { label: '服务场景', prop: 'sceneName', width: 130, slot: true, showHeader: true },
  { label: '设备名称', prop: 'deviceAliasName', width: 120, showHeader: true },
  { label: '设备类型', prop: 'deviceName', width: 160, showHeader: true },
  { label: '故障类型', prop: 'faultType', width: 160, showHeader: true },
  { label: '工单状态', prop: 'customerOrderStatusDesc', slot: true, width: 120, showHeader: true },
  { label: '所属服务商', prop: 'tenantName', width: 160, showHeader: true },
  { label: '所属服务站点', prop: 'providerName', width: 160, showHeader: true },
  { label: '工单优先级', prop: 'priorityLevelDesc', slot: true, width: 120, showHeader: true },
  { label: '工单来源', prop: 'sourceDesc', width: 120, slot: true, showHeader: true },
  { label: '收费类型', prop: 'settledNeedDesc', width: 120, showHeader: true },
  { label: '报修时间', prop: 'createTimeDesc', width: 160, showHeader: true },
  { label: '上门时间', prop: 'visitTimeDesc', width: 160, showHeader: true },
  { label: '接单时间', prop: 'acceptedTimeDesc', width: 160, showHeader: true },
  { label: '完工时间', prop: 'finishTimeDesc', width: 160, showHeader: true }
]
export const repairFilterList = [
  { key: 6, label: '按创建时间' },
  { key: 5, label: '按上门时间' },
  { key: 7, label: '按接单时间' },
  { key: 8, label: '按完工时间' }
]
///**************  end  **************/

///**************  公共  **************/
//0:商户创建 1:服务商创建2巡检建单 3视频诊断建单
export const SourceList = [
  { label: '客户创建', key: 0 },
  { label: '服务商创建', key: 1 }
  // { label: '巡检建单', key: 2 },
  // { label: '视频诊断建单', key: 3 },
  // { label: '微信上报', key: 4 }
]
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
