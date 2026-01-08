// 资产管理
import $ajax from './../script/ajax'

// 分页查询设备入库信息
export const deviceInPage = (data) => {
  return $ajax({ url: `/drsp_asset/device/in/page`, method: 'POST', type: 'body', data: data || {} })
}
// 仓库/库房相关接口
// 获取仓库列表
export const warehouseList = (data) => {
  return $ajax({ url: `/drsp_asset/warehouse/list`, method: 'POST', type: 'body', data: data || {} })
}
// 获取产品下拉列表
export const departmentList = (data) => {
  return $ajax({ url: `/drsp_asset/product/list`, method: 'POST', type: 'body', data: data || {} })
}

// 修改设备
export const modifyDevice = (data) => {
  return $ajax({ url: `/drsp_asset/device/modify`, method: 'POST', type: 'body', data: data || {} })
}

// 获取设备详情
export const getDeviceDetail = (data) => {
  return $ajax({ url: `/drsp_asset/device/detail_with_id`, method: 'GET', data: data || {} })
}

// 获取设备操作历史记录
export const getDeviceLogList = (data) => {
  return $ajax({ url: `/drsp_asset/device/log/page`, method: 'POST', type: 'body', data: data || {} })
}
// 删除设备
export const deleteDevice = (data) => {
  return $ajax({ url: `/drsp_asset/device/delete`, method: 'POST', type: 'body', data: data || {} })
}
// 获取服务商库存统计
export const getProviderInventory = (data) => {
  return $ajax({
    url: `/drsp_asset/device/statistics/provider/inventory`,
    method: 'POST',
    type: 'body',
    data: data || {}
  })
}
// 获取仓库出入库统计
export const getWarehouseOutInStatistics = (data) => {
  return $ajax({
    url: `/drsp_asset/device/statistics/warehouse/out_in`,
    method: 'POST',
    type: 'body',
    data: data || {}
  })
}
// 获取产品统计
export const getProductStatistics = (data) => {
  return $ajax({
    url: `/drsp_asset/device/statistics/product`,
    method: 'POST',
    type: 'body',
    data: data || {}
  })
}

// 仓库统计
export const getWarehouseStatistics = (data) => {
  return $ajax({
    url: `/drsp_asset/device/statistics/warehouse`,
    method: 'POST',
    type: 'body',
    data: data || {}
  })
}
//服务商设备库详情 page
export const getDeviceOutInPage = (data) => {
  return $ajax({
    url: `/drsp_asset/device/out_in/page`,
    method: 'POST',
    type: 'body',
    data: data || {}
  })
}
/********* 维修台账 *******/
// 维修工单统计-按资产设备类型
export const getRepairAssetStat = (data) => {
  return $ajax({
    url: `/drsp_elf/customer/order/repair_asset/stat`,
    method: 'POST',
    type: 'body',
    data: data || {}
  })
}
// 维修工单资产设备列表
export const getRepairAssetDevicePage = (data) => {
  return $ajax({
    url: `/drsp_elf/customer/order/repair_asset/device/page`,
    method: 'POST',
    type: 'body',
    data: data || {}
  })
}

// 通过编码获取机构简介信息
export const getOrgInfoWithCode = (data) => {
  return $ajax({
    url: `/drsp_operation/org/info_with_code`,
    method: 'GET',
    data: data || {}
  })
}
// 获取租户key信息
export const getTenantKeyInfo = (data) => {
  return $ajax({
    url: `/drsp_elf/bank/tenant/key_info`,
    method: 'GET',
    data: data || {}
  })
}
// 分页查询仓库设备记录信息
export const getWarehouseDevicePage = (data) => {
  return $ajax({
    url: `/drsp_asset/device/warehouse_device/page`,
    method: 'POST',
    data: data || {}
  })
}

// 获取盘点时间列表
export const getInventoryTimeList = (data) => {
  return $ajax({
    url: `/drsp_asset/inventory/time_list`,
    method: 'POST',
    data: data || {}
  })
}

// 分页查询盘点信息
export const getInventoryPage = (data) => {
  return $ajax({
    url: `/drsp_asset/inventory/page`,
    method: 'POST',
    data: data || {}
  })
}

// 获取盘点明细列表
export const getInventoryDeviceList = (data) => {
  return $ajax({
    url: `/drsp_asset/inventory/detail_list`,
    method: 'POST',
    data: data || {}
  })
}

// 获取盘点详情
export const getInventoryDetail = (data) => {
  return $ajax({
    url: `/drsp_asset/inventory/detail_with_id`,
    method: 'GET',
    data: data || {}
  })
}

// 获取盘点产品统计
export const getInventoryProductStatistics = (data) => {
  return $ajax({
    url: `/drsp_asset/inventory/statistics/product`,
    method: 'GET',
    data: data || {}
  })
}

// 获取设备列表
export const getDeviceList = (data) => {
  return $ajax({
    url: `/drsp_asset/device/page`,
    method: 'POST',
    type: 'body',
    data: data || {}
  })
}

// 获取设备状态统计
export const getDeviceStatisticsStatusCount = (data) => {
  return $ajax({
    url: `/drsp_asset/device/statistics/status/count`,
    method: 'POST',
    type: 'body',
    data: data || {}
  })
}

// 查询器材设备维修记录详情列表
export const getEquipmentDeviceRepairOrderDetailList = (data) => {
  return $ajax({
    url: `/drsp_elf/equipment/device/repair/order/detail/list`,
    method: 'POST',
    type: 'body',
    data: data || {}
  })
}



