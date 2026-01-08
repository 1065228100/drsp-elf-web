import $ajax from './../script/ajax'
import { matter } from '../config/apis'

export default {
  matterTypePage: (params, options) => {
    return $ajax(Object.assign({ ...matter.matterTypePage, data: params }, options))
  },
  matterTypeCreate: (params, options) => {
    return $ajax(Object.assign({ ...matter.matterTypeCreate, data: params }, options))
  },
  matterTypeDelete: (params, options) => {
    return $ajax(Object.assign({ ...matter.matterTypeDelete, data: params }, options))
  },
  matterTypeModify: (params, options) => {
    return $ajax(Object.assign({ ...matter.matterTypeModify, data: params }, options))
  },
  matterTypeDeleteBatch: (params, options) => {
    return $ajax(Object.assign({ ...matter.matterTypeDeleteBatch, data: params }, options))
  },
  matterOrderCreate: (params, options) => {
    return $ajax(Object.assign({ ...matter.matterOrderCreate, data: params }, options))
  },
  matterTypeList: (params, options) => {
    return $ajax(Object.assign({ ...matter.matterTypeList, data: params }, options))
  },
  matterOrderPage: (params, options) => {
    return $ajax(Object.assign({ ...matter.matterOrderPage, data: params }, options))
  },
  matterOrderDetail: (params, options) => {
    return $ajax(Object.assign({ ...matter.matterOrderDetail, data: params }, options))
  },
  matterOrderInfo: (params, options) => {
    return $ajax(Object.assign({ ...matter.matterOrderInfo, data: params }, options))
  },
  matterOrderClose: (params, options) => {
    return $ajax(Object.assign({ ...matter.matterOrderClose, data: params }, options))
  },
  matterOrderDispatch: (params, options) => {
    return $ajax(Object.assign({ ...matter.matterOrderDispatch, data: params }, options))
  },
  matterOrderRedispatch: (params, options) => {
    return $ajax(Object.assign({ ...matter.matterOrderRedispatch, data: params }, options))
  },
  matterOrderComment: (params, options) => {
    return $ajax(Object.assign({ ...matter.matterOrderComment, data: params }, options))
  },
  inspectOrderComment: (params, options) => {
    return $ajax(Object.assign({ ...matter.inspectOrderComment, data: params }, options))
  },
  matterypeSwitch: (params, options) => {
    return $ajax(Object.assign({ ...matter.matterypeSwitch, data: params }, options))
  }
  
}
