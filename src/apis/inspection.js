import $ajax from './../script/ajax'
import { inspection } from '../config/apis'

export default {
  inspectOrderPage: (params, options) => {
    return $ajax(Object.assign({ ...inspection.inspectOrderPage, data: params }, options))
  },
  inspectOrderDetailBase: (params, options) => {
    return $ajax(Object.assign({ ...inspection.inspectOrderDetailBase, data: params }, options))
  },
  inspectOrderDetailInfo: (params, options) => {
    return $ajax(Object.assign({ ...inspection.inspectOrderDetailInfo, data: params }, options))
  },
  //查询巡检单的巡检模板
  inspectOrderDetailTemplate: (data) => {
    return $ajax({ url: '/drsp_elf/inspect/order/template', type: 'query', method: 'GET', data })
  },
  inspectOrderDetailProgressTotal: (params, options) => {
    return $ajax(Object.assign({ ...inspection.inspectOrderDetailProgressTotal, data: params }, options))
  },
  inspectOrderDetailProgressList: (params, options) => {
    return $ajax(Object.assign({ ...inspection.inspectOrderDetailProgressList, data: params }, options))
  },
  inspectProgressCheckList: (params, options) => {
    return $ajax(Object.assign({ ...inspection.inspectProgressCheckList, data: params }, options))
  },
  inspectProgressComment: (params, options) => {
    return $ajax(Object.assign({ ...inspection.inspectProgressComment, data: params }, options))
  },
  getChildCustomerInfo: (params, options) => {
    return $ajax(Object.assign({ ...inspection.getChildCustomerInfo, data: params }, options))
  },
  inspectOrderDispatch: (params, options) => {
    return $ajax(Object.assign({ ...inspection.inspectOrderDispatch, data: params }, options))
  },
  inspectOrderClose: (params, options) => {
    return $ajax(Object.assign({ ...inspection.inspectOrderClose, data: params }, options))
  },
  inspectOrderChildPerformance: (params, options) => {
    return $ajax(Object.assign({ ...inspection.inspectOrderChildPerformance, data: params }, options))
  },
  inspectOrderEngineerList: (params, options) => {
    return $ajax(Object.assign({ ...inspection.inspectOrderEngineerList, data: params }, options))
  },
  inspectOrderChildClose: (params, options) => {
    return $ajax(Object.assign({ ...inspection.inspectOrderChildClose, data: params }, options))
  },

  /// ************** 巡检单  **************
  //获取巡检单详情
  getInspectOrderChildDetail(data) {
    return $ajax({ url: '/drsp_elf/inspect/order/child/detail', method: 'GET', data: data || {} })
  },
  //根据orderno获取巡检单详情
  getInspectOrderInfo(data) {
    return $ajax({ url: '/drsp_elf/inspect/order/child/info', method: 'GET', type: 'query', data: data || {} })
  },
  //获取机构配置信息列表
  getOrgConfigInfoList(data) {
    return $ajax({ url: '/drsp_operation/org/config/info/list', method: 'GET', type: 'query', data })
  },
  //新建巡检工单
  inspectionOrderCreate(data) {
    return $ajax({ url: '/drsp_elf/inspect/order/create', method: 'post', type: 'body', data })
  },
  //巡检工单关单
  inspectionOrderClose(data) {
    return $ajax({ url: '/drsp_elf/order/close', method: 'post', type: 'body', data })
  },
  //创建巡检工单时，根据任务id获取客户树
  getMaintainCustomerTreeList(data) {
    return $ajax({ url: '/drsp_elf/maintain/plan/customer/tree', method: 'GET', data: data || {} })
  },

  /// ************** 巡检模板  **************
  //查询巡检模板分页
  getInspectiontemplatePage(data) {
    return $ajax({ url: '/drsp_elf/maintain/template/page', method: 'POST', type: 'body', data })
  },
  //查询巡检模板长列表
  getInspectiontemplateList(data) {
    return $ajax({ url: '/drsp_elf/maintain/template/list', method: 'get', type: 'body', data })
  },
  //新增巡检模板
  inspectiontemplateCreate(data) {
    return $ajax({ url: '/drsp_elf/maintain/template/create', method: 'POST', type: 'body', data })
  },
  //修改巡检模板（改名字）
  inspectiontemplateModify(data) {
    return $ajax({ url: '/drsp_elf/maintain/template/modify', method: 'POST', type: 'body', data })
  },
  //删除巡检模板
  inspectiontemplateDelete(data) {
    return $ajax({ url: '/drsp_elf/maintain/template/remove', method: 'POST', type: 'query', data })
  },
  //复制巡检模板
  inspectiontemplateCopy(data) {
    return $ajax({ url: '/drsp_elf/maintain/template/all/copy', method: 'POST', type: 'query', data })
  },
  //查询巡检模板清单信息
  getMaintainTemplateDetail(data) {
    return $ajax({ url: '/drsp_elf/maintain/template/inventory/info', method: 'GET', data: data || {} })
  },
  // 巡检模板内容
  //查询巡检设备分组列表
  getTemplateGroupList(data) {
    return $ajax({ url: '/drsp_elf/maintain/template/device_group/list', method: 'get', type: 'query', data })
  },
  //新增巡检设备分组
  templateGroupCreate(data) {
    return $ajax({ url: '/drsp_elf/maintain/template/device_group/create', method: 'post', type: 'body', data })
  },
  //编辑巡检设备分组
  templateGroupModify(data) {
    return $ajax({ url: '/drsp_elf/maintain/template/device_group/modify', method: 'post', type: 'body', data })
  },
  //删除巡检设备分组
  templateGroupRemove(data) {
    return $ajax({ url: '/drsp_elf/maintain/template/device_group/remove', method: 'post', type: 'query', data })
  },
  //查询巡检设备分类列表
  getTemplateTypeList(data) {
    return $ajax({ url: '/drsp_elf/maintain/template/device_type/list', method: 'get', type: 'query', data })
  },
  //新增巡检设备项
  templateTypeCreate(data) {
    return $ajax({ url: '/drsp_elf/maintain/template/device_type/create', method: 'post', type: 'body', data })
  },
  //编辑巡检设备项
  templateTypeModify(data) {
    return $ajax({ url: '/drsp_elf/maintain/template/device_type/modify', method: 'post', type: 'body', data })
  },
  //删除巡检设备项
  templateTypeRemove(data) {
    return $ajax({ url: '/drsp_elf/maintain/template/device_type/remove', method: 'post', type: 'query', data })
  },
  //查询巡检内容分页列表
  getTemplateTypeContentList(data) {
    return $ajax({ url: '/drsp_elf/maintain/template/device_type/content/page', method: 'post', type: 'body', data })
  },
  //新增巡检内容
  templateTypeContentCreate(data) {
    return $ajax({ url: '/drsp_elf/maintain/template/device_type/content/create', method: 'post', type: 'body', data })
  },
  //编辑巡检内容
  templateTypeContentModify(data) {
    return $ajax({ url: '/drsp_elf/maintain/template/device_type/content/modify', method: 'post', type: 'body', data })
  },
  //删除巡检内容
  templateTypeContentRemove(data) {
    return $ajax({ url: '/drsp_elf/maintain/template/device_type/content/remove', method: 'post', type: 'query', data })
  },

  /// ************** 巡检项目  **************
  // 查询巡检项目分页列表
  getInspectionPage: (data) => {
    return $ajax({ url: '/drsp_elf/maintain/page', method: 'POST', type: 'body', data })
  },
  // 查询巡检项目长列表
  getInspectionList: (data) => {
    return $ajax({ url: '/drsp_elf/maintain/list', method: 'POST', type: 'body', data })
  },
  // 查询巡检项目详情
  getInspectionDetail: (data) => {
    return $ajax({ url: '/drsp_elf/maintain/detail', method: 'get', type: 'query', data })
  },
  //巡检项目创建
  InspectionProjectCreate: (data) => {
    return $ajax({ url: '/drsp_elf/maintain/create', method: 'POST', type: 'body', data })
  },
  //巡检项目编辑
  InspectionProjectModify: (data) => {
    return $ajax({ url: '/drsp_elf/maintain/modify', method: 'POST', type: 'body', data })
  },
  //巡检项目删除
  InspectionProjectRemove: (data) => {
    return $ajax({ url: '/drsp_elf/maintain/remove', method: 'POST', type: 'query', data })
  },
  //巡检项目终止
  InspectionProjectFinish(data) {
    return $ajax({ url: '/drsp_elf/maintain/finish', method: 'POST', type: 'body', data: data })
  },
  // 根据客户租户ID获取树形合同方
  getTreeWithCustomerTenant: (data) => {
    return $ajax({ url: '/drsp_elf/customer/tree_with_customer_tenant', method: 'get', type: 'query', data })
  },

  /// ************** 巡检任务  **************
  //查询巡检任务长列表
  getInspectionTaskList(data) {
    return $ajax({ url: '/drsp_elf/maintain/plan/list', method: 'post', type: 'body', data })
  },
  //查询巡检任务分页
  getInspectionTaskPage(data) {
    return $ajax({ url: '/drsp_elf/maintain/plan/page', method: 'POST', type: 'body', data })
  },
  //获取巡检项目中客户商列表
  getCustomerServiceProviderList(data) {
    return $ajax({ url: '/drsp_elf/customer_service_provider/list', method: 'POST', type: 'body', data })
  },

  //巡检任务创建中，获取全部客户树
  getCustomerAllTree: (data) => {
    return $ajax({ url: '/drsp_elf/customer/all/tree', method: 'GET', type: 'query', data })
  },
  //巡检任务创建
  inspectionTaskCreate: (data) => {
    return $ajax({ url: '/drsp_elf/maintain/plan/create', method: 'POST', type: 'body', data })
  },
  //巡检任务编辑
  inspectionTaskModify: (data) => {
    return $ajax({ url: '/drsp_elf/maintain/plan/modify', method: 'POST', type: 'body', data })
  },
  //查询巡检任务详情
  getInspectionTaskDetail: (data) => {
    return $ajax({ url: '/drsp_elf/maintain/plan/detail', method: 'get', type: 'query', data })
  },
  getInspectionTaskDetailWithNo: (data) => {
    return $ajax({ url: '/drsp_elf/maintain/plan/detail_with_order_no', method: 'get', type: 'query', data })
  },

  //巡检任务详情内，发布巡检任务
  inspectionTaskPublish(data) {
    return $ajax({ url: '/drsp_elf/maintain/plan/publish', method: 'POST', type: 'body', data })
  },
  //巡检任务详情内，删除巡检任务
  inspectionTaskRemove: (data) => {
    const { maintainPlanId } = data
    return $ajax({ url: `/drsp_elf/maintain/plan/remove?maintainPlanId=${maintainPlanId}`, method: 'POST' })
  },
  //巡检任务详情内，完成巡检任务
  inspectionTaskFinish: (data) => {
    return $ajax({ url: '/drsp_elf/maintain/plan/finish', method: 'POST', data })
  },
  //巡检任务详情内-巡检单筛选，获取巡检单子工单统计信息
  getInspectionOrderTotal: (data) => {
    return $ajax({ url: '/drsp_elf/inspect/order/child/total', method: 'get', type: 'query', data })
  },
  // 巡检任务详情内-生成施工单
  inspectionTaskConstructionGenerator: (data) => {
    return $ajax({ url: '/drsp_elf/maintain/plan/construction/generator', method: 'POST', data })
  },
  // 巡检任务详情内-删除施工单
  inspectionTaskConstructionDelete: (data) => {
    return $ajax({ url: '/drsp_elf/maintain/plan/construction/delete', method: 'GET', type: 'query', data })
  }
}
