import $ajax from './../script/ajax'
import { order } from '../config/apis'

export default {
  // 维修单分页
  customerOrderRepairPage: (data) => {
    return $ajax({ url: '/drsp_elf/customer/order/repair/page', method: 'POST', data: data || {}, type: 'body' })
  },
  // 维修单创建
  customerOrderRepairCreate: (data) => {
    return $ajax({ url: '/drsp_elf/customer/order/repair/create', method: 'POST', data: data || {}, type: 'body' })
  },
  // 工单驳回
  orderReturn(data) {
    return $ajax({ url: '/drsp_elf/order/return', method: 'POST', type: 'body', data: data || {} })
  },
  // 工单重新提交
  repairOrderResubmit(data) {
    return $ajax({ url: '/drsp_elf/repair/order/resubmit', method: 'POST', type: 'body', data: data || {} })
  },
  // 工单通过
  repairOrderConfirm(data) {
    return $ajax({ url: '/drsp_elf/repair/order/confirm', method: 'POST', type: 'body', data: data || {} })
  }
}
