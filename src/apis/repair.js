import $ajax from './../script/ajax'
import { repair } from '../config/apis'

export default {
  //工单列表  分页
  orderList: (params, options) => {
    return $ajax(Object.assign({ ...repair.orderList, data: params }, options))
  },
  //创建维修单
  orderCreate: (params, options) => {
    return $ajax(Object.assign({ ...repair.orderCreate, data: params }, options))
  },
  //维修单详情
  orderDetail: (params, options) => {
    return $ajax(Object.assign({ ...repair.orderDetail, data: params }, options))
  },
  //维修单详情
  orderPreview: (params, options) => {
    return $ajax(Object.assign({ ...repair.orderPreview, data: params }, options))
  },
  //电子工单预览公用接口
  orderPreviewPublic: (params, options) => {
    return $ajax(Object.assign({ ...repair.orderPreviewPublic, data: params }, options))
  },
  //关单
  orderClose: (params, options) => {
    return $ajax(Object.assign({ ...repair.orderClose, data: params }, options))
  },
  //派单
  orderDispatch: (params, options) => {
    return $ajax(Object.assign({ ...repair.orderDispatch, data: params }, options))
  },
  //改派
  orderReDispatch: (params, options) => {
    return $ajax(Object.assign({ ...repair.orderReDispatch, data: params }, options))
  },
  //维修单  repair
  orderEventList: (params, options) => {
    return $ajax(Object.assign({ ...repair.orderEventList, data: params }, options))
  },
  //获取派单的工程师
  orderEngineers: (params, options) => {
    return $ajax(Object.assign({ ...repair.orderEngineers, data: params }, options))
  },
  //回复工单
  orderReply: (params, options) => {
    return $ajax(Object.assign({ ...repair.orderReply, data: params }, options))
  },
  //验收工程单
  estimateRepairOrderDetail: (params, options) => {
    return $ajax(Object.assign({ ...repair.estimateRepairOrderDetail, data: params }, options))
  },
  //获取验收信息
  orderCommentInfo: (params, options) => {
    return $ajax(Object.assign({ ...repair.orderCommentInfo, data: params }, options))
  },
  // 工单审批
  orderApprove: (params, options) => {
    return $ajax(Object.assign({ ...repair.orderApprove, data: params }, options))
  }
}
