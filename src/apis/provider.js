import $ajax from './../script/ajax'
import { provider } from '../config/apis'

export default {
  //网点树
  providerTree: (params, options) => {
    return $ajax(Object.assign({ ...provider.providerTree, data: params }, options))
  },
  //网点所有的树
  providerAllTree: (params, options) => {
    return $ajax(Object.assign({ ...provider.providerAllTree, data: params }, options))
  },
  //获取网点数组列表，下拉选择用
  providerList: (params, options) => {
    return $ajax(Object.assign({ ...provider.providerList, data: params }, options))
  },
  //20240428 drsp2.1新增
  //网点员工列表  不分页
  employeeList: (params, options) => {
    let url = provider.employeeList.url + '/' + params.id
    return $ajax(Object.assign({ ...provider.employeeList, data: params, url }, options))
  },
  //网点员工详情
  employeeDetail: (params) => {
    let url = '/drsp_elf/provider' + '/' + params
    return $ajax({ url, method: 'GET', type: 'query' })
  },
  //分页查询审核人员
  getRecordApplyPage: (data) => {
    return $ajax({ url: '/drsp_elf/provider/employee/record_apply/page', method: 'POST', type: 'body', data })
  },
  //获取员工审核申请结果列表
  getRecordApplyEmployee: (params) => {
    let url = '/drsp_elf/provider/employee/record_apply' + '/' + params
    return $ajax({ url, method: 'GET', type: 'query' })
  },
  //员工备案申请操作
  employeeApply: (data) => {
    return $ajax({ url: '/drsp_elf/provider/employee/apply', method: 'POSt', type: 'body', data })
  },
  //20240428 drsp2.1新增  --end

  //该网点父层员工列表，不分页
  employeeParentList: (params, options) => {
    let url = provider.employeeParentList.url + '/' + params.id
    return $ajax(Object.assign({ ...provider.employeeList, data: params, url }, options))
  },
  //网点员工新增
  employeeAdd: (params, options) => {
    return $ajax(Object.assign({ ...provider.employeeAdd, data: params }, options))
  },
  //网点员工更新
  employeeUpdate: (params, options) => {
    return $ajax(Object.assign({ ...provider.employeeUpdate, data: params }, options))
  },
  //网点列表
  providerChildList: (params, options) => {
    let url = provider.providerChildList.url + '/' + params.id
    return $ajax(Object.assign({ ...provider.providerChildList, data: params, url }, options))
  },
  //网点新增
  providerAdd: (params, options) => {
    return $ajax(Object.assign({ ...provider.providerAdd, data: params }, options))
  },
  //网点编辑
  providerUpdate: (params, options) => {
    return $ajax(Object.assign({ ...provider.providerUpdate, data: params }, options))
  },
  //网点删除
  providerDelete: (params, options) => {
    return $ajax(Object.assign({ ...provider.providerDelete, data: params }, options))
  },
  //服务商详情
  providerDetail: (params, options) => {
    let url = provider.providerDetail.url + '/' + params.id
    return $ajax(Object.assign({ ...provider.providerDetail, data: params, url }, options))
  },
  //更新企业logo
  providerUpdateLogo: (params, options) => {
    return $ajax(Object.assign({ ...provider.providerUpdateLogo, data: params }, options))
  },
  //企业更新信息
  providerUpdateService: (params, options) => {
    return $ajax(Object.assign({ ...provider.providerUpdateService, data: params }, options))
  },
  //删除企业员工
  providerEmployeeDelete: (params, options) => {
    return $ajax(Object.assign({ ...provider.providerEmployeeDelete, data: params }, options))
  },
  providerPlanAdd: (params, options) => {
    return $ajax(Object.assign({ ...provider.providerPlanAdd, data: params }, options))
  },
  providerPlanDelete: (params, options) => {
    return $ajax(Object.assign({ ...provider.providerPlanDelete, data: params }, options))
  },
  createPlan: (params, options) => {
    return $ajax(Object.assign({ ...provider.createPlan, data: params }, options))
  },

  //服务商工单配置信息
  getConfigOrderInfo(data) {
    return $ajax({ url: '/drsp_elf/provider/config/order/info', method: 'GET', data: data || {} })
  },
  //服务商工单配置信息
  setConfigOrderInfo(data) {
    return $ajax({ url: '/drsp_elf/provider/config/order/setting', method: 'POST', type: 'body', data: data || {} })
  },
  providerConfigModuleSetting: (data) => {
    return $ajax({ url: '/drsp_elf/provider/config/module/setting', method: 'POST', type: 'body', data: data || {} })
  },
  providerConfigModuleList: (data) => {
    return $ajax({ url: '/drsp_elf/provider/config/module/list', method: 'GET', data: data || {} })
  },
  providerConfigModuleInfo: (data) => {
    return $ajax({ url: '/drsp_elf/provider/config/module/info', method: 'GET', data: data || {} })
  },
  //服务商工单配置信息 - 2024-0605新增
  getConfigModuleInfo(data) {
    return $ajax({ url: '/drsp_elf/provider/config/module/info_with_type', method: 'GET', data: data || {} })
  },
}
