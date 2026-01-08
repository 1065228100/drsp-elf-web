import $ajax from './../script/ajax'
import { customer } from '../config/apis'

export default {
  //当前用户用户的权限的树
  customerCurrentTree: (params, options) => {
    return $ajax(Object.assign({ ...customer.customerCurrentTree, data: params }, options))
  },

  /**
 * @author: hm, 6/6/21
 * des: 银行客户列表分页
 */
  customerPage(params) {
    return $ajax(Object.assign({ url: '/drsp_elf/customer/page', method: 'POST', data: params, type: 'body' }))
  },

  //服务商分发客户
  providerRelation: (params) => {
    return $ajax({ url: '/drsp_elf/customer/relation', method: 'POST', type: 'body', data: params })
  },

  /**
   * @author: huimingchen, 2020-05-15
   * des: 根据客户id 获取本身以及该客户下面的所有子客户
   */
  queryChildClientsById: (params, options) => {
    let url = customer.queryChildClientsById.url + '/' + params.id
    return $ajax(Object.assign({ ...customer.queryChildClientsById, data: params, url }, options))
  },
  /**
   * @author: hm, 2020-05-15
   * des: 根据客户id 获取本身以及该客户下面的所有联系人
   * 这个接口没了
   */
  queryCustomerContacts: (params, options) => {
    let url = customer.queryCustomerContacts.url + '/' + params.id
    return $ajax(Object.assign({ ...customer.queryCustomerContacts, data: params, url }, options))
  },
  //编辑创建联系人
  customerCreateAndEdit: (params, options) => {
    return $ajax(Object.assign({ ...customer.customerCreateAndEdit, data: params }, options))
  },
  //删除联系人
  deleteCustomerItem: (params, options) => {
    return $ajax(Object.assign({ ...customer.deleteCustomerItem, data: params }, options))
  },
  customerDetail: (params, options) => {
    let url = customer.customerDetail.url + '/' + params.id
    return $ajax(Object.assign({ ...customer.customerDetail, data: params, url }, options))
  },
  customerList: (params, options) => {
    let url = customer.customerList.url
    return $ajax(Object.assign({ ...customer.customerList, data: params, url }, options))
  },
  queryEmployeesByClientId: (params, options) => {
    let url = customer.queryEmployeesByClientId.url + '/' + params.id
    return $ajax(Object.assign({ ...customer.queryEmployeesByClientId, data: params, url }, options))
  },
  clientUpdate: (params, options) => {
    return $ajax(Object.assign({ ...customer.clientUpdate, data: params }, options))
  },
  clientAdd: (params, options) => {
    return $ajax(Object.assign({ ...customer.clientAdd, data: params }, options))
  },
  clientDelete: (params, options) => {
    return $ajax(Object.assign({ ...customer.clientDelete, data: params }, options))
  },
  customerContactUpdate: (params, options) => {
    return $ajax(Object.assign({ ...customer.customerContactUpdate, data: params }, options))
  },
  customerContactAdd: (params, options) => {
    return $ajax(Object.assign({ ...customer.customerContactAdd, data: params }, options))
  },
  //删除客户联系人
  deleteCustomerContact: (params, options) => {
    let url = customer.customerContactDelete.url + '/' + params.id
    return $ajax(Object.assign({ ...customer.customerContactDelete, data: params, url }, options))
  },
  customerTreeWithProvider: (params, options) => {
    return $ajax(Object.assign({ ...customer.customerTreeWithProvider, data: params }, options))
  },
  //根据mac 地址查询客户详情
  customerDetailWithMac: (params, options) => {
    return $ajax(Object.assign({ ...customer.customerDetailWithMac, data: params }, options))
  },
  //添加客户的时候银行选择的客户列表
  bankChildrenList: (params, options) => {
    return $ajax(Object.assign({ ...customer.bankChildrenList, data: params }, options))
  },
  backChildrenWithParent: (params, options) => {
    return $ajax(Object.assign({ ...customer.backChildrenWithParent, data: params }, options))
  },
  //巡检单  根据客户函查询详情
  bankCustomerDetail: (params, options) => {
    return $ajax(Object.assign({ ...customer.bankCustomerDetail, data: params }, options))
  },
  /**
   * @author: cr, 2022/11/30
   * des: 获取定制化树形客户
   */
  customerExtTree(params) {
    return $ajax(Object.assign({ url: '/drsp_elf/customer/ext/tree', method: 'GET', data: params }))
  },
  /**
   * @author: cr, 2022/11/30
   * des: 获取自己及下级树形服务商
   */
  providerChildTree(params) {
    return $ajax(Object.assign({ url: '/drsp_elf/provider/child_tree', method: 'GET', data: params }))
  },
  /**
   * @author: cr, 2022/11/30
   * des: 获取自己及下级树形服务商
   */
  engineerListWithProvider(params) {
    return $ajax(Object.assign({ url: '/drsp_elf/engineer/list_with_provider', method: 'POST', data: params, type: 'body' }))
  },
  /**
   * @author: cr, 2022/11/30
   * des: 客户相关接口
   */
  customerTree(params) {
    return $ajax(Object.assign({ url: '/drsp_elf/customer/tree', method: 'GET', data: params }))
  },
  customerListById(params) {
    return $ajax(Object.assign({ url: '/drsp_elf/maintain/provider/list', method: 'GET', data: params }))
  },
  customerTreeList(params) {
    return $ajax(Object.assign({ url: '/drsp_elf/maintain/customer/tree', method: 'GET', data: params }))
  },
  customerListByQuarter(params) {
    return $ajax(Object.assign({ url: '/drsp_elf/maintain/plan/customer/list_with_cycle', method: 'POST', data: params }))
  },
  maintainPlanCustomerList(params) {
    return $ajax(Object.assign({ url: '/drsp_elf/maintain/plan/customer/list', method: 'GET', data: params }))
  },
  /**
   * @author: cr, 2023/03/17
   * des: 客户相关接口
   */
  customerChildWithProvider(params) {
    return $ajax(Object.assign({ url: '/drsp_elf/customer/child_with_provider', method: 'GET', data: params }))
  },
  //批量切换网点类型 2024-0607
  updateBatch(data) {
    return $ajax(Object.assign({ url: '/drsp_elf/customer/update/batch', method: 'POST', type: 'body', data }))
  },
  //获取客户网点信息
  getCustomerInfo(data) {
    return $ajax(Object.assign({ url: '/drsp_elf/customer/info', method: 'get', type: 'get', data }))
  },
}
