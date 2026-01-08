import $ajax from './../script/ajax'
import { resource } from '../config/apis'

export default {
  /**
   * @author: huimingchen, 2020-04-26
   * des: 网点的工程师
   */
  stationEngineer: (params, options) => {
    return $ajax(Object.assign({ ...resource.stationEngineer, data: params }, options))
  },
  /**
   * @author: huimingchen, 2020-05-12
   * des: 银行客户管理
   */
  bankClient: (params, options) => {
    return $ajax(Object.assign({ ...resource.bankClient, data: params }, options))
  },
  /**
   * @author: huimingchen, 2020-05-12
   * des: 客户联系人
   */
  clientContact: (params, options) => {
    return $ajax(Object.assign({ ...resource.clientContact, data: params }, options))
  },
  /**
   * @author: huimingchen, 2020-05-13
   * des: 个人版外包商备案
   */
  personOutsourceList: (params, options) => {
    return $ajax(Object.assign({ ...resource.personOutsourcesList, data: params }, options))
  },
  /**
   * @author: huimingchen, 2020-05-13
   * des: 企业版外包商备案
   */
  clientOutsourceList: (params, options) => {
    return $ajax(Object.assign({ ...resource.clientOutsourcesList, data: params }, options))
  },
  /**
   * @author: huimingchen, 2020-05-13
   * des: 根据企业id获取企业员工列表
   */
  clientStaffs: (params, options) => {
    return $ajax(Object.assign({ ...resource.clientStaffs, data: params }, options))
  }
}
