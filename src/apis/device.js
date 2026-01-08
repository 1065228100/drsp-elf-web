import $ajax from './../script/ajax'
import { device } from '../config/apis'

export default {
  //根据类型查询设备或者故障类型信息
  deviceFaultList: (params, options) => {
    return $ajax(Object.assign({ ...device.deviceFaultList, data: params }, options))
  },

  //分页查询制造商
  manufacturerPage: (data) => {
    return $ajax({ url: '/drsp_asset/manufacturer/page', method: 'POST', type: 'body', data })
  },

  //新增制造商
  manufacturerCreate: (data) => {
    return $ajax({ url: '/drsp_asset/manufacturer/create', method: 'POST', type: 'body', data })
  },

  //修改制造商
  manufacturerModify: (data) => {
    return $ajax({ url: '/drsp_asset/manufacturer/modify', method: 'POST', type: 'body', data })
  },

  //删除制造商
  manufacturerDelete: (data) => {
    return $ajax({ url: '/drsp_asset/manufacturer/delete', method: 'POST', type: 'body', data })
  },

  //获取制造商详情
  manufacturerDetailWithId: (data) => {
    return $ajax({ url: '/drsp_asset/manufacturer/detail_with_id', method: 'get', type: 'query', data })
  },

  //获取制造商下拉列表
  manufacturerList: (data) => {
    return $ajax({ url: '/drsp_asset/manufacturer/list', method: 'POST', type: 'body', data })
  },

  //分页查询产品
  productPage: (data) => {
    return $ajax({ url: '/drsp_asset/product/page', method: 'POST', type: 'body', data })
  },

  // 获取产品下拉列表
  productList: (data) => {
    return $ajax({ url: '/drsp_asset/product/list', method: 'POST', type: 'body', data })
  },

  //新增产品
  productCreate: (data) => {
    return $ajax({ url: '/drsp_asset/product/create', method: 'POST', type: 'body', data })
  },

  //修改产品
  productModify: (data) => {
    return $ajax({ url: '/drsp_asset/product/modify', method: 'POST', type: 'body', data })
  },

  //删除产品
  productDelete: (data) => {
    return $ajax({ url: '/drsp_asset/product/delete', method: 'POST', type: 'body', data })
  }
}
