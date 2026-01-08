/*
 * @Descripttion: 工程交付 - 全部工程
 * @Author: hehua
 * @Date: 2024-07-05 09:55:45
 * @LastEditors: hehua
 * @LastEditTime: 2024-07-16 14:48:30
 */
import $ajax from '@/script/ajax'

export default {
  engineeringTaskTypeCreate: (data) => {
    return $ajax({ url: '/drsp_elf/engineering/task/type/create', method: 'POST', type: 'body', data })
  },
  engineeringTaskTypeDelete: (data) => {
    return $ajax({ url: '/drsp_elf/engineering/task/type/delete', method: 'get', type: 'query', data })
  },
  engineeringTaskTypeDeleteBatch: (data) => {
    return $ajax({ url: '/drsp_elf/engineering/task/type/batch', method: 'get', type: 'query', data })
  },
  engineeringTaskTypeModify: (data) => {
    return $ajax({ url: '/drsp_elf/engineering/task/type/modify', method: 'POST', type: 'body', data })
  },

  engineeringProjectCreate: (data) => {
    return $ajax({ url: '/drsp_elf/engineering/project/create', method: 'POST', type: 'body', data })
  },
  // 删除工程项目
  engineeringProjectRemove: (data) => {
    return $ajax({ url: '/drsp_elf/engineering/project/remove', method: 'POST', type: 'body', data })
  },
  // 修改工程项目
  engineeringProjectModify: (data) => {
    return $ajax({ url: '/drsp_elf/engineering/project/modify', method: 'POST', type: 'body', data })
  },
  // 工程完成详情
  engineeringProjectFinishInfo: (data) => {
    return $ajax({ url: '/drsp_elf/engineering/project/finish_info', method: 'get', type: 'body', data })
  },
  engineeringProjectDetail: (data) => {
    return $ajax({ url: '/drsp_elf/engineering/project/detail', method: 'get', type: 'query', data })
  },
  engineeringProjectClose: (data) => {
    return $ajax({ url: '/drsp_elf/engineering/project/close', method: 'post', type: 'query', data })
  },
  engineeringProjectApprove: (data) => {
    return $ajax({ url: '/drsp_elf/engineering/project/approve', method: 'POST', type: 'body', data })
  },
  //工程项目长列表查询
  getEngineeringProjectList(data) {
    return $ajax({ url: '/drsp_elf/engineering/project/list', method: 'POST', type: 'body', data: data || {} })
  },
  //工程项目阶段切换
  engineeringProjectStageSwitch: (data) => {
    return $ajax({ url: '/drsp_elf/engineering/project/stage/switch', method: 'POST', type: 'body', data })
  },
  //工程项目分页查询
  getEngineeringProjectPage: (data) => {
    return $ajax({ url: '/drsp_elf/engineering/project/page', method: 'POST', type: 'body', data })
  },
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
  },
  //des: 获取工程阶段统计
  orderStageStat(data) {
    return $ajax({ url: '/drsp_elf/engineering/order/stage/stat', method: 'POST', data: data || {} })
  },
  //des: 获取合并器材
  orderEquipmentContentInfo(data) {
    return $ajax({ url: '/drsp_elf/order/equipment/content_info', method: 'GET', data: data || {} })
  }
}
