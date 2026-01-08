import $ajax from './../script/ajax'
import { warning } from '../config/apis'

export default {
  //工单列表  分页
  orderList: (params, options) => {
    return $ajax(Object.assign({ ...warning.orderList, data: params }, options))
  },
  faultTypeList: (params, options) => {
    return $ajax(Object.assign({ ...warning.faultTypeList, data: params }, options))
  },
  faultStatusList: (params, options) => {
    return $ajax(Object.assign({ ...warning.faultStatusList, data: params }, options))
  },
  noHandleNum: (params, options) => {
    return $ajax(Object.assign({ ...warning.noHandleNum, data: params }, options))
  },
  handleWarning: (params, options) => {
    return $ajax(Object.assign({ ...warning.handleWarning, data: params }, options))
  },
  getProviders: (params, options) => {
    return $ajax(Object.assign({ ...warning.getProviders, data: params }, options))
  },
  getRecommendEngineer: (params, options) => {
    return $ajax(Object.assign({ ...warning.getRecommendEngineer, data: params }, options))
  }
}
