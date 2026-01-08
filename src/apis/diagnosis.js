import $ajax from '../script/ajax'
export default {
  //分页查询排查结果
  equipmentDevicePage: (data) => {
    return $ajax({ url: '/drsp_elf/equipment/device/page', method: 'POST', type: 'body', data })
  }
}
