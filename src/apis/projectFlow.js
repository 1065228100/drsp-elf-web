import $ajax from './../script/ajax'
import { projectFlow } from '../config/apis'

export default {
  //费用变更审核
  changeFeeList: (params, options) => {
    return $ajax(Object.assign({ ...projectFlow.changeFeeList, data: params }, options))
  },
  /**
   * @author: huimingchen, 2020-04-24
   * des: 费用变更审核
   */
  audit: (params, options) => {
    return $ajax(Object.assign({ ...projectFlow.audit, data: params }, options))
  }
}
