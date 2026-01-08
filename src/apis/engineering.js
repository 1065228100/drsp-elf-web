/*
 * @Descripttion:
 * @Author: hehua
 * @Date: 2023-08-17 17:45:21
 * @LastEditors: hehua
 * @LastEditTime: 2023-10-09 17:25:22
 */
import $ajax from './../script/ajax'
import { engineering } from '../config/apis'

export default {
  engineeringTaskTypePage: (params, options) => {
    return $ajax(Object.assign({ ...engineering.engineeringTaskTypePage, data: params }, options))
  },
  engineeringTaskTypeCreate: (params, options) => {
    return $ajax(Object.assign({ ...engineering.engineeringTaskTypeCreate, data: params }, options))
  },
  engineeringTaskTypeDelete: (params, options) => {
    return $ajax(Object.assign({ ...engineering.engineeringTaskTypeDelete, data: params }, options))
  },
  engineeringTaskTypeDeleteBatch: (params, options) => {
    return $ajax(Object.assign({ ...engineering.engineeringTaskTypeDeleteBatch, data: params }, options))
  },
  engineeringTaskTypeModify: (params, options) => {
    return $ajax(Object.assign({ ...engineering.engineeringTaskTypeModify, data: params }, options))
  },
  engineeringProjectPage: (params, options) => {
    return $ajax(Object.assign({ ...engineering.engineeringProjectPage, data: params }, options))
  },
  engineeringProjectCreate: (params, options) => {
    return $ajax(Object.assign({ ...engineering.engineeringProjectCreate, data: params }, options))
  },
  // 删除工程项目
  engineeringProjectRemove: (params, options) => {
    return $ajax(Object.assign({ ...engineering.engineeringProjectRemove, data: params }, options))
  },
  // 修改工程项目
  engineeringProjectModify: (params, options) => {
    return $ajax(Object.assign({ ...engineering.engineeringProjectModify, data: params }, options))
  },
  // 工程完成详情
  engineeringProjectFinishInfo: (params, options) => {
    return $ajax(Object.assign({ ...engineering.engineeringProjectFinishInfo, data: params }, options))
  },
  engineeringProjectDetail: (params, options) => {
    return $ajax(Object.assign({ ...engineering.engineeringProjectDetail, data: params }, options))
  },
  engineeringProjectClose: (params, options) => {
    return $ajax(Object.assign({ ...engineering.engineeringProjectClose, data: params }, options))
  },
  engineeringProjectApprove: (params, options) => {
    return $ajax(Object.assign({ ...engineering.engineeringProjectApprove, data: params }, options))
  },
  ///2023-08-17新增
  //des: 工程设置- 工程项目管理 - 详情 - 查询工程单列表
  getEngineerOrderList(data) {
    return $ajax({ url: '/drsp_elf/engineering/order/list', method: 'POST', type: 'body', data: data || {} })
  },
  //des: 工程设置- 工程项目管理 - 详情 - 获取工程项目工程师列表
  getProjectEngineerList(data) {
    return $ajax({ url: '/drsp_elf/engineering/project/engineer/list', method: 'POST', type: 'body', data: data || {} })
  },
  //des: 工程设置- 工程项目管理 - 详情 - 获取工程单统计
  getEngineeringOrderStat(data) {
    return $ajax({ url: '/drsp_elf/engineering/order/stat', method: 'POST', type: 'body', data: data || {} })
  },
  //des: 工程设置- 工程项目管理 - 详情 - 审批工程项目
  orderApprove(data) {
    return $ajax({ url: '/drsp_elf/engineering/project/approve', method: 'POST', type: 'body', data: data || {} })
  },
  //des: 工程设置- 工程项目管理 - 详情 - 分配绩效 20231009
  orderComplete(data) {
    return $ajax({ url: '/drsp_elf/engineering/project/complete', method: 'POST', type: 'body', data: data || {} })
  },
  //des: 工程设置- 工程项目管理 - 详情 - 关闭工程项目
  orderClose(data) {
    return $ajax({ url: '/drsp_elf/engineering/project/close', method: 'POST', type: 'body', data: data || {} })
  }
}
