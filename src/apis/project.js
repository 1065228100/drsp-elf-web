import $ajax from './../script/ajax'
import { project } from '../config/apis'

export default {
  //订单列表
  orderList: (params, options) => {
    return $ajax(Object.assign({ ...project.orderList, data: params }, options))
  },
  //新建工程单
  orderCreate: (params, options) => {
    return $ajax(Object.assign({ ...project.orderCreate, data: params }, options))
  },
  //工程单详情
  orderDetail: (params, options) => {
    return $ajax(Object.assign({ ...project.orderDetail, data: params }, options))
  },
  //工单审核
  orderAudit: (params, options) => {
    return $ajax(Object.assign({ ...project.orderAudit, data: params }, options))
  },
  //发布需求
  orderPublish: (params, options) => {
    return $ajax(Object.assign({ ...project.orderPublish, data: params }, options))
  },
  //工单材料列表
  materialList: (params, options) => {
    return $ajax(Object.assign({ ...project.materialList, data: params }, options))
  },
  //申请项目材料
  applyMaterial: (params, options) => {
    return $ajax(Object.assign({ ...project.applyMaterial, data: params }, options))
  },
  //工程单详情页面的费用变更列表
  costGroup: (params, options) => {
    return $ajax(Object.assign({ ...project.costGroup, data: params }, options))
  },
  //变更费用提交
  costApply: (params, options) => {
    return $ajax(Object.assign({ ...project.costApply, data: params }, options))
  },
  //费用变更审核列表
  costList: (params, options) => {
    return $ajax(Object.assign({ ...project.costList, data: params }, options))
  },
  //费用变更审核
  costAudit: (params, options) => {
    return $ajax(Object.assign({ ...project.costAudit, data: params }, options))
  },
  projectEvents: (params, options) => {
    return $ajax(Object.assign({ ...project.projectEvents, data: params }, options))
  },
  projectFollow: (params, options) => {
    return $ajax(Object.assign({ ...project.projectFollow, data: params }, options))
  },
  //获取项目需求信息
  projectRequirement: (params, options) => {
    return $ajax(Object.assign({ ...project.projectRequirement, data: params }, options))
  },
  projectBidList: (params, options) => {
    return $ajax(Object.assign({ ...project.projectBidList, data: params }, options))
  },
  //派单
  dispatchOutsourcer: (params, options) => {
    return $ajax(Object.assign({ ...project.dispatchOutsourcer, data: params }, options))
  },
  //改派
  reDispatchOutsourcer: (params, options) => {
    return $ajax(Object.assign({ ...project.reDispatchOutsourcer, data: params }, options))
  },
  //初审
  auditFirst: (params, options) => {
    return $ajax(Object.assign({ ...project.auditFirst, data: params }, options))
  },
  finalAudit: (params, options) => {
    return $ajax(Object.assign({ ...project.finalAudit, data: params }, options))
  },
  projectFeeStat: (params, options) => {
    return $ajax(Object.assign({ ...project.projectFeeStat, data: params }, options))
  },
}
