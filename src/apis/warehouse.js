import $ajax from './../script/ajax'

export default {
  // 库存流转单分页列表
  getStockFlowOrderPage(data) {
    return $ajax({ url: '/drsp_elf/warehouse/stock/flow/order/page', method: 'POST', type: 'body', data: data || {} })
  },

  // 库存流转单导出
  exportStockFlowOrder(data) {
    return $ajax({ url: '/drsp_elf/warehouse/stock/flow/order/export', method: 'POST', type: 'body', data: data || {} })
  },

  // 库存流转单详情
  getStockFlowOrderDetail(data) {
    return $ajax({ url: '/drsp_elf/warehouse/stock/flow/order/detail', method: 'GET', data: data || {} })
  },
  // warehouse/stock/equipment/flow/record?equipmentId=8552105209656094720
  getEquipmentFlowRecord(data) {
    return $ajax({ url: '/drsp_elf/warehouse/stock/equipment/flow/record/page', method: 'POST', data: data || {} })
  },

  /**
   * 获取流转单详情
   * @param {Object} params
   * @param {string} params.orderNo - 流转单号
   */
  getFlowOrderDetail(data) {
    return $ajax({
      url: '/drsp_elf/warehouse/stock/flow/order/detail',
      method: 'get',
      data
    })
  }
}
