/*
 * @Descripttion: 工程交付 - 全部工单
 * @Author: hehua
 * @Date: 2024-07-05 10:16:03
 * @LastEditors: hehua
 * @LastEditTime: 2024-07-16 14:49:08
 */
import $ajax from '@/script/ajax'

export default {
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
  //获取工程单信息
  getEngineeringDetail(data) {
    return $ajax({ url: '/drsp_elf/engineering/order/detail', method: 'GET', data })
  },
  //工程单关单
  orderClose(data) {
    return $ajax({ url: '/drsp_elf/engineering/order/close', method: 'GET', data })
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

  // ******************新建工程单******************
  //des: 工程交付-全部工单-创建工单-获取工单事项列表
  getMatterTypeList(data) {
    return $ajax({ url: '/drsp_elf/engineering/project/stage/task/list', method: 'GET', data })
  },
  //des: 工程交付-全部工单-创建工单-获取工单阶段列表
  getStageTypeList(data) {
    return $ajax({ url: '/drsp_elf/engineering/project/stage/list', method: 'GET', data })
  },
  //des: 工程交付-全部工单-创建工单-创建工程单
  engineeringOrderCreate(data) {
    return $ajax({ url: '/drsp_elf/engineering/order/create', method: 'POST', type: 'body', data })
  },
}