import $ajax from '@/script/ajax'
import { contract } from '@/config/apis'

export default {
  contractList: (params, options) => {
    return $ajax(Object.assign({ ...contract.contractList, data: params }, options))
  },
  contractSave: (params, options) => {
    return $ajax(Object.assign({ ...contract.contractSave, data: params }, options))
  },
  //合同详情
  contractDetail: (params, options) => {
    return $ajax(Object.assign({ ...contract.contractDetail, data: params }, options))
  }
}
