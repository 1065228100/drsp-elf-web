/*
 * @Descripttion: 统计分析相关接口
 * @Author: hehua
 * @Date: 2023-08-04 11:16:37
 * @LastEditors: hehua
 * @LastEditTime: 2023-09-18 10:48:34
 */
import $ajax from '../script/ajax'

export default {
  //des: 绩效管理相关接口
  getProviderStart(params) {
    return $ajax({ url: '/drsp_elf/performance/stat/provider/stat', method: 'POST', data: params, type: 'body' })
  },
  //des: 查询服务商人员绩效统计列表
  getProviderUserStart(params) {
    return $ajax({ url: '/drsp_elf/performance/stat/provider/user/stat', method: 'POST', data: params, type: 'body' })
  },
  /***********************2.7.2 绩效管理 */
  // 工单绩效-服务站绩效
  statOrderProviderAPI(params) {
    return $ajax({ url: '/drsp_elf/performance/stat/order/provider', method: 'POST', data: params, type: 'body' })
  },
  // 工单绩效-服务站绩效明细
  statOrderProviderDetailsAPI(params) {
    return $ajax({
      url: '/drsp_elf/performance/stat/order/provider/details',
      method: 'POST',
      data: params,
      type: 'body'
    })
  },
  // 工单绩效-工程师绩效
  statOrderEngineerAPI(params) {
    return $ajax({
      url: '/drsp_elf/performance/stat/order/engineer',
      method: 'POST',
      data: params,
      type: 'body'
    })
  },
  // 工单绩效-工程师绩效明细
  statOrderEngineerDetailsAPI(params) {
    return $ajax({
      url: '/drsp_elf/performance/stat/order/engineer/details',
      method: 'POST',
      data: params,
      type: 'body'
    })
  },
  /***********************2.7.2 绩效管理 */
  //des: 查询人员绩效列表
  getUserRecord(params) {
    return $ajax({ url: '/drsp_elf/performance/stat/user/record', method: 'POST', data: params, type: 'body' })
  },
  //des: 服务商绩效统计列表导出
  exportProviderStart(params) {
    return $ajax({ url: '/drsp_elf/performance/stat/provider/stat/export', method: 'POST', data: params, type: 'body' })
  },
  //des: 服务商人员绩效统计列表导出
  exportProviderUserStart(params) {
    return $ajax({
      url: '/drsp_elf/performance/stat/provider/user/stat/export',
      method: 'POST',
      data: params,
      type: 'body'
    })
  },

  ///2023-09-14新增工单统计接口
  //des: 客户工单趋势统计
  getOrderCustomerTrend(params) {
    return $ajax({ url: '/drsp_elf/order/stat/customer/trend', method: 'POST', data: params, type: 'body' })
  },
  //des: 工程师工单完工统计
  getOrderEngineer(params) {
    return $ajax({ url: '/drsp_elf/order/stat/engineer', method: 'POST', data: params, type: 'body' })
  },
  //des: 工单完工统计
  getOrderFinish(params) {
    return $ajax({ url: '/drsp_elf/order/stat/finish', method: 'POST', data: params, type: 'body' })
  },
  //des: 服务商工单趋势统计
  getOrderProviderTrend(params) {
    return $ajax({ url: '/drsp_elf/order/stat/provider/trend', method: 'POST', data: params, type: 'body' })
  },
  //des: 服务商用户工单趋势统计
  getOrderProviderUserTrend(params) {
    return $ajax({ url: '/drsp_elf/order/stat/provider/user/trend', method: 'POST', data: params, type: 'body' })
  },
  ///以下为列表
  //des: 网点工单繁忙度列表统计
  getBusynessCustomer(params) {
    return $ajax({ url: '/drsp_elf/order/stat/busyness/customer', method: 'POST', data: params, type: 'body' })
  },
  //des:服务站工单繁忙度统计
  getBusynessProvider(params) {
    return $ajax({ url: '/drsp_elf/order/stat/busyness/provider', method: 'POST', data: params, type: 'body' })
  },
  //des: 服务站人员繁忙度列表统计
  getBusynessProviderUser(params) {
    return $ajax({ url: '/drsp_elf/order/stat/busyness/provider/user', method: 'POST', data: params, type: 'body' })
  },
  //des: 服务站繁忙度统计导出
  ExportBusynessProvider(params) {
    return $ajax({ url: '/drsp_elf/order/stat/busyness/provider/export', method: 'POST', data: params, type: 'body' })
  },
  //des: 服务站用户繁忙度统计导出
  ExportBusynessProviderUser(params) {
    return $ajax({
      url: '/drsp_elf/order/stat/busyness/provider/user/export',
      method: 'POST',
      data: params,
      type: 'body'
    })
  },
  // 服务站周期绩效统计列表
  getServiceStationCyclePerformanceStatisticsList(params) {
    return $ajax({ url: '/drsp_elf/performance/stat/cycle/provider/stat', method: 'POST', data: params, type: 'body' })
  },

  // 导出服务站周期绩效统计列表
  exportServiceStationCyclePerformanceStatisticsList(params) {
    return $ajax({
      url: '/drsp_elf/performance/stat/cycle/provider/stat/export',
      method: 'POST',
      data: params,
      type: 'body'
    })
  },

  // 获取 工程师周期设定 列表
  getEngineerCycleSettingList(params) {
    return $ajax({
      url: '/drsp_elf/performance/stat/cycle/provider/user/stat',
      method: 'POST',
      data: params,
      type: 'body'
    })
  },

  // 发放登记接口
  issuanceRegistration(params) {
    return $ajax({
      url: '/drsp_elf/performance/stat/settle',
      method: 'POST',
      data: params,
      type: 'body'
    })
  },
  // 获取发放登记列表接口
  getIssuanceRegistration(params) {
    return $ajax({
      url: '/drsp_elf/performance/stat/settle/record/page',
      method: 'POST',
      data: params,
      type: 'body'
    })
  },
  // 获取交通补贴列表接口
  getTrafficSubsidyList(params) {
    return $ajax({
      url: '/drsp_elf/performance/stat/provider/subsidy/stat/overview',
      method: 'POST',
      data: params,
      type: 'body'
    })
  },
  // 获取服务商人员交通补贴列表接口
  getProviderUserTrafficSubsidyList(params) {
    return $ajax({
      url: '/drsp_elf/performance/stat/provider/user/subsidy/stat',
      method: 'POST',
      data: params,
      type: 'body'
    })
  },
  // 获取服务商人员交通补贴列表接口
  getProviderUserTrafficSubsidyPage(params) {
    return $ajax({
      url: '/drsp_elf/performance/subsidy/page',
      method: 'POST',
      data: params,
      type: 'body'
    })
  }
}
