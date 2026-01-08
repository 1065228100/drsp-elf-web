import $ajax from './../script/ajax'
import { engineer } from '../config/apis'

export default {
  //工程师列表
  engineerList: (params, options) => {
    return $ajax(Object.assign({ ...engineer.engineerList, data: params }, options))
  },
  //添加工程师
  engineerAdd: (params, options) => {
    return $ajax(Object.assign({ ...engineer.engineerAdd, data: params }, options))
  },
  //编辑工程师
  engineerEdit: (params, options) => {
    return $ajax(Object.assign({ ...engineer.engineerEdit, data: params }, options))
  },
  //批量添加工程师
  batchEngineerAdd: (params, options) => {
    return $ajax(Object.assign({ ...engineer.batchEngineerAdd, data: params }, options))
  },
  //删除网点工程师
  engineerDelete: (params, options) => {
    let url = engineer.engineerDelete.url + '/' + params.id
    return $ajax(Object.assign({ ...engineer.engineerDelete, data: params, url }, options))
  },
  //获取推荐工程师
  engineerRecommend: (params, options) => {
    return $ajax(Object.assign({ ...engineer.engineerRecommend, data: params }, options))
  },
  //工程师详情
  engineerDetail: (params, options) => {
    return $ajax(
      Object.assign(
        { ...engineer.engineerDetail, url: `${engineer.engineerDetail.url}/${params.id}`, data: params },
        options
      )
    )
  }
}
