import $ajax from './../script/ajax'

// 众包广场
export const getCrowdSourcingSquare = (data) => {
  return $ajax({ url: `/drsp_elf/crowdSourcing/square/page`, method: 'POST', type: 'body', data: data || {} })
}
// 众包订单创建
export const createCrowdSourcingOrder = (data) => {
  return $ajax({ url: `/drsp_elf/crowdSourcing/order/create`, method: 'POST', type: 'body', data: data || {} })
}
// 关联工单详情
export const getRepairOrderDetail = (data) => {
  return $ajax({ url: `/drsp_elf/bank/order/detail`, method: 'get', data: data || {} })
}
// 众包订单详情
export const getCrowdSourcingOrderDetail = (data) => {
  return $ajax({ url: `/drsp_elf/crowdSourcing/order/detail`, method: 'get', data: data || {} })
}
// 众包申请列表
export const getCrowdSourcingApplyList = (data) => {
  return $ajax({ url: `/drsp_elf/crowdSourcing/apply/page`, method: 'POST', type: 'body', data: data || {} })
}
// 众包订单列表
export const getCrowdSourcingOrderList = (data) => {
  return $ajax({ url: `/drsp_elf/crowdSourcing/order/list`, method: 'POST', type: 'body', data: data || {} })
}
// 众包订单分页
export const getCrowdSourcingOrderPage = (data) => {
  return $ajax({ url: `/drsp_elf/crowdSourcing/order/page`, method: 'POST', type: 'body', data: data || {} })
}
// 众包订单删除
export const removeCrowdSourcingOrder = (data) => {
  return $ajax({ url: `/drsp_elf/crowdSourcing/order/remove`, method: 'POST', type: 'body', data: data || {} })
}
// 众包订单发布
export const publishCrowdSourcingOrder = (data) => {
  return $ajax({ url: `/drsp_elf/crowdSourcing/order/publish`, method: 'POST', type: 'body', data: data || {} })
}
// 开启众包服务商接口 /provider/child/crowd_sourcing/list
export const openCrowdSourcingServiceList = (data) => {
  return $ajax({ url: `/drsp_elf/provider/child/crowd_sourcing/list`, method: 'POST', type: 'body', data: data || {} })
}
// 众包订单拒绝
export const rejectCrowdSourcingOrder = (data) => {
  return $ajax({ url: `/drsp_elf/crowdSourcing/order/reject`, method: 'POST', type: 'body', data: data || {} })
}
// 众包订单发布关闭
export const closeCrowdSourcingOrder = (data) => {
  return $ajax({ url: `/drsp_elf/crowdSourcing/order/publish/close`, method: 'POST', type: 'body', data: data || {} })
}
// 众包订单派发
export const dispatchCrowdSourcingOrder = (data) => {
  return $ajax({ url: `/drsp_elf/crowdSourcing/order/dispatch`, method: 'POST', type: 'body', data: data || {} })
}
// 众包订单合作列表
export const getCrowdSourcingOrderCooperateList = (data) => {
  return $ajax({ url: `/drsp_elf/crowdSourcing/order/cooperate/page`, method: 'POST', type: 'body', data: data || {} })
}
// 众包订单发布信息
export const getCrowdSourcingOrderPublishInfo = (data) => {
  return $ajax({ url: `/drsp_elf/crowdSourcing/order/publish/info`, method: 'get', data: data || {} })
}
// 众包订单合作详情
export const getCrowdSourcingOrderCooperateDetail = (data) => {
  return $ajax({ url: `/drsp_elf/crowdSourcing/order/cooperate/detail`, method: 'get', data: data || {} })
}
// 众包管理列表
export const getCrowdSourcingManageList = (data) => {
  return $ajax({ url: `/drsp_elf/crowdSourcing/manage/page`, method: 'POST', type: 'body', data: data || {} })
}
// 众包施工列表
export const getCrowdSourcingConstructionList = (data) => {
  return $ajax({ url: `/drsp_elf/crowdSourcing/construction/page`, method: 'POST', type: 'body', data: data || {} })
}
// 众包施工详情
export const getCrowdSourcingConstructionDetail = (data) => {
  return $ajax({ url: `/drsp_elf/crowdSourcing/construction/detail`, method: 'get', data: data || {} })
}
// 众包任务列表
export const getCrowdSourcingTaskList = (data) => {
  return $ajax({ url: `/drsp_elf/crowdSourcing/task/page`, method: 'POST', type: 'body', data: data || {} })
}
// 众包任务详情
export const getCrowdSourcingTaskDetail = (data) => {
  return $ajax({ url: `/drsp_elf/crowdSourcing/task/detail`, method: 'get', data: data || {} })
}
// 众包订单完成详情
export const getCrowdSourcingOrderCompleteDetail = (data) => {
  return $ajax({ url: `/drsp_elf/crowdSourcing/order/complete/detail`, method: 'get', data: data || {} })
}
// 众包设备信息
export const getCrowdSourcingEquipmentInfo = (data) => {
  return $ajax({ url: `/drsp_elf/crowdSourcing/equipment/info`, method: 'get', data: data || {} })
}
// 众包单同步器材
export const syncCrowdSourcingEquipment = (data) => {
  return $ajax({ url: `/drsp_elf/crowdSourcing/equipment/sync`, method: 'POST', type: 'body', data: data || {} })
}
// 查询众包交付分页列表
export const getCrowdSourcingPayList = (data) => {
  return $ajax({ url: `/drsp_elf/crowdSourcing/pay/page`, method: 'POST', type: 'body', data: data || {} })
}
