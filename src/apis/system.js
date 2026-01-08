import $ajax from './../script/ajax'
import { system } from '../config/apis'

export default {
  /**
   * @author: huimingchen, 2020-04-26
   * des: 查询角色列表
   */
  roleList: (params, options) => {
    return $ajax(Object.assign({ ...system.roleList, data: params }, options))
  },
  /**
   * @author: huimingchen, 2020-05-14
   * des: 查询人员列表
   */
  personnelList: (params, options) => {
    return $ajax(Object.assign({ ...system.personnelList, data: params }, options))
  },
  /**
   * @author: huimingchen, 2020-05-14
   * des: 获取站点列表
   */
  stationList: (params, options) => {
    return $ajax(Object.assign({ ...system.stationList, data: params }, options))
  },

  ///***************系统设置 - 库存器材库 2023-10-27***************
  getDictEquipmentPage(data) {
    return $ajax({ url: '/drsp_elf/equipment/page', method: 'POST', type: 'body', data: data || {} })
  },
  createDictEquipment(data) {
    return $ajax({ url: '/drsp_elf/equipment/create', method: 'POST', type: 'body', data: data || {} })
  },
  modifyDictEquipment(data) {
    return $ajax({ url: '/drsp_elf/equipment/modify', method: 'POST', type: 'body', data: data || {} })
  },
  getDictEquipmentList(data) {
    return $ajax({ url: '/drsp_elf/equipment/list', method: 'get', data: data || {} })
  },
  postDictEquipmentList(data) {
    return $ajax({ url: '/drsp_elf/equipment/list', method: 'post', type: 'body', data: data || {} })
  },
  deleteDictEquipment(data) {
    return $ajax({ url: '/drsp_elf/equipment/delete', method: 'GET', data: data || {} })
  },
  deleteDictEquipmentBatch(data) {
    return $ajax({ url: '/drsp_elf/equipment/delete/batch', method: 'GET', data: data || {} })
  },
  /************************** 2.8.2 ****************************/
  //设备类型管理-添加设备类型
  AddGroupCreateAPI(data) {
    return $ajax({ url: '/drsp_elf/equipment/group/create', method: 'POST', data: data || {} })
  },
  // 设备类型管理-获取设备类型列表
  getEquipmentGroupList(data) {
    return $ajax({ url: '/drsp_elf/equipment/group/list', method: 'GET', data: data || {} })
  },
  // 设备类型管理-删除设备类型
  deleteGroupEquipmentAPI(data) {
    return $ajax({ url: '/drsp_elf/equipment/group/delete', method: 'GET', data: data || {} })
  },
  // 设备类型管理-修改设备类型状态
  changeEquipmentStatusAPI(data) {
    return $ajax({ url: '/drsp_elf/equipment/status/switch', method: 'POST', data: data || {} })
  },
  /******************* 2.9.0 ********************/
  // 仓库管理-仓库列表
  warehousePageAPI(data) {
    return $ajax({ url: '/drsp_elf/warehouse/page', method: 'POST', data: data || {} })
  },
  // 仓库管理-新增仓库
  warehouseCreateAPI(data) {
    return $ajax({ url: '/drsp_elf/warehouse/create', method: 'POST', data: data || {} })
  },
  // 仓库管理-修改仓库
  warehouseModifyAPI(data) {
    return $ajax({ url: '/drsp_elf/warehouse/modify', method: 'POST', data: data || {} })
  },
  // 仓库管理-删除仓库
  warehouseDeleteAPI(data) {
    return $ajax({ url: '/drsp_elf/warehouse/delete', method: 'GET', data: data || {} })
  },
  // 仓库管理-仓库列表
  warehouseListAPI(data) {
    return $ajax({ url: '/drsp_elf/warehouse/list', method: 'POST', data: data || {} })
  },
  // 仓库管理-查询仓库库存总览信息
  warehouseStockOverviewAPI(data) {
    return $ajax({ url: '/drsp_elf/warehouse/stock/overview', method: 'POST', data: data || {} })
  },
  // 仓库管理-查询仓库库存详情信息
  warehouseStockDetailAPI(data) {
    return $ajax({ url: '/drsp_elf/warehouse/stock/detail', method: 'GET', data: data || {} })
  },
  // 仓库管理-查询仓库合作商库存详情信息
  warehouseCooperate_stockDetailAPI(data) {
    return $ajax({ url: '/drsp_elf/warehouse/cooperate_stock/detail', method: 'GET', data: data || {} })
  },
  // 出入库单列表
  warehouseStockOrderPageAPI(data) {
    return $ajax({ url: '/drsp_elf/warehouse/stock/order/page', method: 'POST', data: data || {} })
  },
  // 出入库单详情
  warehouseStockOrderDetailAPI(data) {
    return $ajax({ url: '/drsp_elf/warehouse/stock/order/detail', method: 'GET', data: data || {} })
  },
  // 设备类型管理-绑定设备类型安装终端绩效值
  bindEquipmentGroupPerformanceAPI(data) {
    return $ajax({ url: '/drsp_elf/equipment/group/performance/bind', method: 'POST', data: data || {} })
  },
  // 获取地图配置信息
  getMapConfig() {
    return $ajax({ url: '/drsp_operation/config/map/info', method: 'GET' })
  }
}
