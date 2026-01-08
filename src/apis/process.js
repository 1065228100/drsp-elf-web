import $ajax from './../script/ajax'
import { process } from '../config/apis'

export default {
  listGroup: (params, options) => {
    return $ajax(Object.assign({ ...process.listGroup, data: params }, options))
  },

  //新增项目模板
  projectAdd: (params, options) => {
    return $ajax(Object.assign({ ...process.projectAdd, data: params }, options))
  },
  //项目流程启用或者禁用
  projectSwitch: (params, options) => {
    return $ajax(Object.assign({ ...process.projectSwitch, data: params }, options))
  },
  //删除项目流程
  projectDelete: (params, options) => {
    return $ajax(Object.assign({ ...process.projectDelete, data: params }, options))
  },
  maintainRelation: (params, options) => {
    return $ajax(Object.assign({ ...process.maintainRelation, data: params }, options))
  },
  maintainTemplateRemove: (params, options) => {
    return $ajax(Object.assign({ ...process.maintainTemplateRemove, data: params }, options))
  },

  maintainTemplateCopy: (params, options) => {
    return $ajax(Object.assign({ ...process.maintainTemplateCopy, data: params }, options))
  },

  maintainTemplateModify: (params, options) => {
    return $ajax(Object.assign({ ...process.maintainTemplateModify, data: params }, options))
  },

  maintianTemplateContentCreate: (params, options) => {
    return $ajax(Object.assign({ ...process.maintianTemplateContentCreate, data: params }, options))
  },

  maintainDeviceType: (params, options) => {
    return $ajax(Object.assign({ ...process.maintainDeviceType, data: params }, options))
  },

  maintainDeviceContent: (params, options) => {
    return $ajax(Object.assign({ ...process.maintainDeviceContent, data: params }, options))
  },

  maintainTemplateContentRemove: (params, options) => {
    return $ajax(Object.assign({ ...process.maintainTemplateContentRemove, data: params }, options))
  },

  maintainEdit: (params, options) => {
    return $ajax(Object.assign({ ...process.maintainEdit, data: params }, options))
  },

  maintainTemplateCreate: (params, options) => {
    return $ajax(Object.assign({ ...process.maintainTemplateCreate, data: params }, options))
  },

  maintainDeviceTypeCreate: (params, options) => {
    return $ajax(Object.assign({ ...process.maintainDeviceTypeCreate, data: params }, options))
  },
  //编辑设备名称
  maintainDeviceEdit: (params, options) => {
    return $ajax(Object.assign({ ...process.maintainDeviceEdit, data: params }, options))
  },
  maintainContentEdit: (params, options) => {
    return $ajax(Object.assign({ ...process.maintainContentEdit, data: params }, options))
  },
  //根据ID查询维保计划
  maintainGetListById: (params, options) => {
    return $ajax(Object.assign({ ...process.maintainGetListById, data: params }, options))
  },
  maintainPlanPage: (params, options) => {
    return $ajax(Object.assign({ ...process.maintainPlanPage, data: params }, options))
  },

  //巡检项目详情内，关闭工单
  maintainClose(data) {
    return $ajax({ url: '/drsp_elf/maintain/close', method: 'GET', data: data || {} })
  },
  //巡检项目详情内列表，编辑任务里面的客户树
  maintainCustomerTreeList(data) {
    return $ajax({ url: '/drsp_elf/maintain/plan/customer/tree', method: 'GET', data: data || {} })
  },
  //巡检项目详情内列表，编辑任务（新建巡检任务服务客户）
  maintainModifyCustomer(data) {
    return $ajax({ url: '/drsp_elf/maintain/plan/modify', method: 'POST', type: 'body', data: data || {} })
  },
  //巡检任务内的巡检单列表
  getMaintainInspectOrderList(data) {
    return $ajax({ url: '/drsp_elf/inspect/order/list', method: 'POST', type: 'body', data: data || {} })
  },
  //巡检任务内的巡检单统计
  getMaintainInspectOrderList(data) {
    return $ajax({ url: '/drsp_elf/inspect/order/list', method: 'POST', type: 'body', data: data || {} })
  },
  //巡检任务内详情内的完成
  finishInspect(data) {
    return $ajax({ url: '/drsp_elf/maintain/plan/finish', method: 'POST', type: 'body', data: data || {} })
  },
  maintainPlanTemplateModify: (params, options) => {
    return $ajax(Object.assign({ ...process.maintainPlanTemplateModify, data: params }, options))
  }
}
