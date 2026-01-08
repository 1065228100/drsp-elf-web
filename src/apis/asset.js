import $ajax from './../script/ajax'

//获取车辆列表
export const carList = (data) => {
  return $ajax({
    url: `/drsp_asset/car/list`,
    method: 'POST',
    type: 'body',
    data: data || {}
  })
}
// 根据车辆ID统计在库设备数量
export const carInventorySettingList = (data) => {
  return $ajax({
    url: `/drsp_asset/car/inventory/setting/list`,
    method: 'POST',
    type: 'body',
    data: data || {}
  })
}
