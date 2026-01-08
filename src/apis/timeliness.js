/*
 * @Descripttion: 系统设置 - 时效设置
 * @Author: hehua
 * @Date: 2023-11-12 15:16:01
 * @LastEditors: hehua
 * @LastEditTime: 2023-11-13 15:49:45
 */

import $ajax from '../script/ajax'

export default {
  //获取客户列表
  getRepairList: (params) => $ajax({ url: '/drsp_elf/customer/child', method: 'GET', data: params }),
  getTimelinessConfig: (data) => $ajax({ url: '/drsp_elf/order/timeliness/config/list', method: 'POST', data: data }),
  setTimelinessConfig: (data) => $ajax({ url: '/drsp_elf/order/timeliness/config/setting', method: 'POST', type: 'body', data: data }),
}