import $ajax from './../script/ajax'
import { foundation } from '../config/apis'

export default {
  //删除单个文件
  uploadFile(params, options) {
    return $ajax(Object.assign({ ...foundation.uploadFile, data: params }, options))
  },
  // 发票上传
  InvoiceUpload: (params, options) => {
    return $ajax(Object.assign({ ...foundation.InvoiceUpload, data: params }, options))
  },
  //上传多个文件
  uploadFiles(params, options) {
    return $ajax(Object.assign({ ...foundation.uploadFiles, data: params }, options))
  },
  /**
   * @author: huimingchen, 2020-04-23
   * des: 获取省市区地址
   */
  areaQuery: (params, options) => {
    const url = `${foundation.areaQuery.url}/${params.parentId}`
    return $ajax(Object.assign({ ...foundation.areaQuery, data: params, url }, options))
  },
  //字典请求
  dictListType: (params, options) => {
    return $ajax(Object.assign({ ...foundation.dictListType, data: params }, options))
  },
  //id字典列表
  dictListIds: (params, options) => {
    return $ajax(Object.assign({ ...foundation.dictListIds, data: params }, options))
  },
  //发送短信验证码
  sendVerifyCode: (params, options) => {
    return $ajax(Object.assign({ ...foundation.sendVerifyCode, data: params }, options))
  }
}
