import $ajax from './../script/ajax'
import { order } from '../config/apis'

export default {
  //工单事件列表
  orderEvents: (params, options) => {
    return $ajax(Object.assign({ ...order.orderEvents, data: params }, options))
  },
  //工单催单
  orderRemind: (params, options) => {
    return $ajax({ ...order.orderRemind, data: params, ...options })
  },
  //工单催单
  orderRemind: (params, options) => {
    return $ajax({ ...order.orderRemind, data: params, ...options })
  },
  // 查询
  performanceTypeList: (params, options) => {
    return $ajax({ ...order.performanceTypeList, data: params, ...options })
  },
  // 查询
  performanceOrderDefaultDoorFee: (params, options) => {
    return $ajax({ ...order.performanceOrderDefaultDoorFee, data: params, ...options })
  },
  // 创建
  performanceTypeCreate: (params, options) => {
    return $ajax({ ...order.performanceTypeCreate, data: params, ...options })
  },
  // 修改
  performanceTypeModify: (params, options) => {
    return $ajax({ ...order.performanceTypeModify, data: params, ...options })
  },
  // 删除
  performanceTypeDelete: (params, options) => {
    return $ajax({
      ...order.performanceTypeDelete,
      data: params,
      ...options,
      url: order.performanceTypeDelete.url + `?id=${params.id}`
    })
  },
  // 获取工程师列表
  orderEngineerList: (params, options) => {
    return $ajax({ ...order.orderEngineerList, data: params, ...options })
  },
  // 审核退回
  orderReject: (params, options) => {
    return $ajax({ ...order.orderReject, data: params, ...options })
  },
  // 查询工单绩效信息
  orderEquipmentContentInfo: (params, options) => {
    return $ajax({ ...order.orderEquipmentContentInfo, data: params, ...options })
  },

  ///2023-08-15新增
  //查询工程单列表
  getEngineeringOrderPage(data) {
    return $ajax({ url: '/drsp_elf/engineering/order/page', method: 'POST', type: 'body', data: data || {} })
  },
  //查询工程任务类型下拉列表
  getEngineeringTaskTypeList(data) {
    return $ajax({ url: '/drsp_elf/engineering/task/type/list', method: 'GET', data })
  },
  //工程项目分页查询
  getEngineeringProjectPage(data) {
    return $ajax({ url: '/drsp_elf/engineering/project/page', method: 'POST', data })
  },
  //工程项目分页查询
  getEngineeringProjectList(data) {
    return $ajax({ url: '/drsp_elf/engineering/project/list', method: 'POST', type: 'body', data: data || {} })
  },
  //创建工程单
  engineeringCreate(data) {
    return $ajax({ url: '/drsp_elf/engineering/order/create', method: 'POST', type: 'body', data: data || {} })
  },
  //获取工程单信息
  getEngineeringDetail(data) {
    return $ajax({ url: '/drsp_elf/engineering/order/detail', method: 'GET', data })
  },
  //工程单关单
  orderClose(data) {
    return $ajax({ url: '/drsp_elf/order/close', method: 'POST', type: 'body', data: data || {} })
  },
  //工程单派单
  orderDispatch(data) {
    return $ajax({ url: '/drsp_elf/engineering/order/dispatch', method: 'POST', type: 'body', data: data || {} })
  },
  //工程单改派
  orderReDispatch(data) {
    return $ajax({ url: '/drsp_elf/engineering/order/redispatch', method: 'POST', type: 'body', data: data || {} })
  },
  //查询工单工程师列表[包含被派人员所属站点工程师以及派单工程师]
  orderEngineers(data) {
    return $ajax({ url: '/drsp_elf/order/engineer/list', method: 'POST', type: 'body', data: data || {} })
  },
  //工程项目 - 绩效分配重新查询工程师 - 查询工单工程师列表[包含被派人员所属站点工程师以及派单工程师]
  getOrderEngineersPeopleList(data) {
    return $ajax({ url: '/drsp_elf/order/engineer/list', method: 'POST', type: 'body', data: data || {} })
  },
  /**************** 2.8.4-外包结算单 ************/
  getOutsourceListAPI(data) {
    return $ajax({
      url: '/drsp_elf/informatization/outsource/settle/performance/info',
      method: 'GET',
      data
    })
  },
  /****************  工单公共操作接口  **************** */
  //公共工程单审核
  orderApprove(data) {
    return $ajax({ url: '/drsp_elf/order/approve', method: 'POST', type: 'body', data: data || {} })
  },
  //公共修订
  orderUpdate(data) {
    return $ajax({ url: '/drsp_elf/order/update', method: 'POST', type: 'body', data })
  },
  //公共修订
  orderRevise(data) {
    return $ajax({ url: '/drsp_elf/order/revise', method: 'POST', type: 'body', data })
  },
  // 公共绩效修订
  orderPerformanceUpdate(data) {
    return $ajax({ url: '/drsp_elf/order/performance/update', method: 'POST', type: 'body', data })
  },
  //公共派单
  orderPublicDispatch(data) {
    return $ajax({ url: '/drsp_elf/order/dispatch', method: 'POST', type: 'body', data: data || {} })
  },
  //公共改派
  orderPublicReDispatch(data) {
    return $ajax({ url: '/drsp_elf/order/redispatch', method: 'POST', type: 'body', data: data || {} })
  },
  //公共取消
  orderPublicCancel(data) {
    return $ajax({ url: '/drsp_elf/order/cancel', method: 'POST', type: 'body', data: data || {} })
  },
  // 公共更新工单状态  （工单需要工程师修订）
  orderPublicUpdateStatus(data) {
    return $ajax({ url: '/drsp_elf/order/status/update', method: 'POST', type: 'body', data: data || {} })
  },
  //工单验收操作
  orderCommentRateAPI(data) {
    return $ajax({ url: '/drsp_elf/order/comment ', method: 'POST', type: 'body', data: data || {} })
  },
  //公共废弃
  orderPublicDiscard(data) {
    return $ajax({ url: '/drsp_elf/order/discard', method: 'POST', type: 'body', data: data || {} })
  },
  //公共退回
  orderPublicRevoke(data) {
    return $ajax({ url: '/drsp_elf/order/revoke', method: 'POST', type: 'body', data: data || {} })
  },
  //公共审核驳回
  orderPublicReject(data) {
    return $ajax({ url: '/drsp_elf/order/reject', method: 'POST', type: 'body', data: data || {} })
  },
  //公共关单
  orderPublicClose(data) {
    return $ajax({ url: '/drsp_elf/order/close', method: 'POST', type: 'body', data })
  },
  //巡检项目特殊退回
  orderMaintainRevoke(data) {
    return $ajax({ url: '/drsp_elf/maintain/revoke', method: 'POST', data: data || {} })
  },
  //公共获取工单未响应数量
  getOrderNotResponseStat(params) {
    return $ajax({ url: '/drsp_elf/order/not_response/stat', method: 'GET', data: params || {} })
  },
  //
  /****************  end  **************** */

  ///2023-10-27新增  v.1.6.1信息化
  //查询信息化项目分页列表
  getInformatizationProjectPage(data) {
    return $ajax({ url: '/drsp_elf/informatization/project/page', method: 'POST', type: 'body', data: data || {} })
  },
  //查询信息化器材分页列表
  getInformatizationEquipmentPage(data) {
    return $ajax({ url: '/drsp_elf/informatization/equipment/page', method: 'POST', type: 'body', data: data || {} })
  },
  //查询信息化器材拆分列表
  getInformatizationEquipmentSplitList(data) {
    return $ajax({
      url: '/drsp_elf/informatization/equipment/split/list',
      method: 'POST',
      type: 'body',
      data: data || {}
    })
  },
  //查询信息化器材使用列表
  getInformatizationEquipmentUseList(data) {
    return $ajax({
      url: '/drsp_elf/informatization/equipment/use/list',
      method: 'POST',
      type: 'body',
      data: data || {}
    })
  },

  ///2023-11-24新增  v.1.6.3优化
  //设置表头配置
  setTableHeader(data) {
    return $ajax({ url: '/drsp_elf/order/table/header/setting', method: 'POST', type: 'body', data: data || {} })
  },
  //查询表头配置信息
  getTableHeader(data) {
    return $ajax({ url: '/drsp_elf/order/table/header/info', method: 'GET', data: data || {} })
  },
  /************************* 绩效设定2024-9.06-2.7.1 ********************************/

  performanceProviderListAPI: (params, options) => {
    return $ajax({ ...order.performanceProviderListAPI, data: params, ...options })
  },
  performanceProviderAPI: (params, options) => {
    return $ajax({ ...order.performanceProviderAPI, data: params, ...options })
  },
  performanceProviderTypeModifyAPI: (params, options) => {
    return $ajax({ ...order.performanceProviderTypeModifyAPI, data: params, ...options })
  },
  performanceProviderAllocationListAPI: (params, options) => {
    return $ajax({ ...order.performanceProviderAllocationListAPI, data: params, ...options })
  },
  performanceProviderAllocationInitAPI: (params, options) => {
    return $ajax({ ...order.performanceProviderAllocationInitAPI, data: params, ...options })
  },
  performanceProviderAllocationModifyAPI: (params, options) => {
    return $ajax({ ...order.performanceProviderAllocationModifyAPI, data: params, ...options })
  },
  performanceProviderAllocationAPI: (params, options) => {
    return $ajax({ ...order.performanceProviderAllocationAPI, data: params, ...options })
  },
  performanceProviderAllocationRecordAPI: (params, options) => {
    return $ajax({ ...order.performanceProviderAllocationRecordAPI, data: params, ...options })
  },
  performanceCycleInfoAPI: (params, options) => {
    return $ajax({ ...order.performanceCycleInfoAPI, data: params, ...options })
  },
  performanceCycleModifyAPI: (params, options) => {
    return $ajax({ ...order.performanceCycleModifyAPI, data: params, ...options })
  },
  //
  orderAddressUpdateAPI: (params, options) => {
    return $ajax({ ...order.orderAddressUpdateAPI, data: params, ...options })
  },
  // 获取交通补贴信息
  getSubsidyInfoAPI: (params, options) => {
    return $ajax({ ...order.getSubsidyInfoAPI, data: params, ...options })
  },
  // 获取信息化器材分类列表
  getInformatizationEquipmentCategoryListAPI: (data) => {
    return $ajax({
      url: '/drsp_elf/informatization/equipment/category/list',
      method: 'POST',
      type: 'body',
      data: data || {}
    })
  },
  // 绑定信息化器材分类绩效
  bindInformatizationEquipmentCategoryPerformanceAPI: (data) => {
    return $ajax({
      url: '/drsp_elf/informatization/equipment/category/performance/bind',
      method: 'POST',
      type: 'body',
      data: data || {}
    })
  },
  // 批量关单
  orderCloseBatch: (data) => {
    return $ajax({
      url: '/drsp_elf/order/close/batch',
      method: 'POST',
      type: 'body',
      data: data || {}
    })
  }
}
