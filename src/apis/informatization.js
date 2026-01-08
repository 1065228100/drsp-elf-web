import $ajax from './../script/ajax'
import { informatization } from '../config/apis'

export default {
  informatizationProjectPage: (params, options) => {
    return $ajax(Object.assign({ ...informatization.informatizationProjectPage, data: params }, options))
  },
  informatizationEquipmentPage: (params, options) => {
    return $ajax(Object.assign({ ...informatization.informatizationEquipmentPage, data: params }, options))
  },
  //删除施工单信息 - 2024-1856新增
  deleteInformatizationOrder(data) {
    return $ajax({ url: '/drsp_elf/informatization/construction/order/delete', method: 'GET', type: 'query', data })
  }
}
