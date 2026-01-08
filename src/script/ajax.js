/**
 * @2019-07-22
 * @author: huimingchen
 * desc: 全局请求接口，我还是觉得 ajax 好听一点
 */
import axios from 'axios'
import md5 from 'js-md5'
import Env from './../utils/env'
import buffer from 'buffer'
import store from './../store'
import { xhrDefaultType, aesSwitch, defaultMethods, xhrLimitTimeout, successResCode } from '../config/config'
import { encrypt } from './aesEncryption'
import { XhrContentTypes, TokenInvalidCodes } from '../config/enums'
import { Message as $message } from 'element-ui'
import Utils from '@/utils'
/**
 * @2019-07-22
 * @author: huimingchen
 * desc: 第一个是api
 */

export function getSignAuth(config) {
  let defaultUrl = config.url
  let union = '&'
  let contentLength = -1
  let paramsStr = ''
  if (!config.method || config.method === defaultMethods) {
    let urlParamsStr = ''
    for (let i = 0; i < Object.keys(config.data || {}).length; i++) {
      let paramKey = Object.keys(config.data)[i]
      urlParamsStr += (i === 0 ? '' : '&') + paramKey + '=' + config.data[paramKey]
    }
    paramsStr = Object.keys(config.data || {}).length !== 0 ? union + urlParamsStr : ''
  } else {
    if (config.data && Object.keys(config.data).length) {
      contentLength = buffer.Buffer.byteLength(JSON.stringify(config.data), 'utf8')
    } else {
      contentLength = 0
    }
  }

  let tempUrl = defaultUrl.toLocaleLowerCase() + paramsStr
  tempUrl = tempUrl.replace('?', '')
  let baseString = config.method.toLocaleUpperCase() + tempUrl + contentLength
  let token = store.getters.token

  const auth = token + ' ' + md5(baseString + token)
  const sign = md5(baseString + 'bank.abc.imyxg')
  return { auth, sign, token }
}

export default (params) =>
  new Promise((resolve, reject) => {
    let timeout = params.timeout || xhrLimitTimeout
    const signAuth = getSignAuth(params)
    if (params.contentType === XhrContentTypes.form) {
      let formData = new FormData()
      Object.keys(params.data).forEach((key) => {
        if (Array.isArray(params.data[key])) {
          params.data[key].forEach((item) => {
            formData.append(key, item)
          })
        } else {
          formData.append(key, params.data[key])
        }
      })
      params.data = formData
      // decodeURIComponent()
    } else {
      //20240709新增，避免累赘的外层data重新赋值
      params.data = params.data || {}
    }
    //20240709新增，避免累赘的type，除非有特殊需求
    if (!params.type && ['post', 'POST'].includes(params.method)) params.type = 'body'
    if (!params.type && ['get', 'GET'].includes(params.method)) params.type = 'query'
    Promise.race([
      axios({
        url: params.url,
        method: params.method || defaultMethods,
        params: params.type !== 'body' && params.data,
        data: params.type !== 'query' && params.data,
        headers: {
          tenant_key: Env.getTenant_key(),
          // origin: encodeURIComponent(window.location.origin),
          tenantOrigin: encodeURIComponent(Env.isDev() ? 'https://telf.imyxg.com' : window.location.origin),
          'Content-type': params.contentType || xhrDefaultType,
          'Tenant-Id': store.getters.tenantId,
          token: store.getters.token,
          auth: signAuth.auth,
          sign: signAuth.sign
        }
      }),
      new Promise((resolve1, reject1) => {
        setTimeout(() => {
          reject1('timeout')
        }, timeout)
      })
    ])
      .then((res) => {
        typeof params.willEnd === 'function' && params.willEnd(res.data)
        //这个地方判断其code的正确性
        !res.data && (res.data = {})
        if (res.data.answer) {
          resolve(res.data)
        } else if (res.data.code === successResCode) {
          //如果需要携带message信息，则将返回对象直接出去，否则抛出去的是其data属性
          resolve(params.withMessage ? res.data : res.data.data)
        } else if (TokenInvalidCodes.indexOf(res.data.code) !== -1) {
          $message.error('登录过期，请重新登录')
          store.dispatch('InvalidToken')
          reject({})
        } else {
          reject({
            errMsg: res.data.msg || '呀，系统开了点小差',
            errCode: res.data.code,
            errData: res.data.data,
            err: res
            // errType:  暂时不定义
          })
        }
      })
      .catch((err) => {
        typeof params.willEnd === 'function' && params.willEnd(err)
        const errMsg = err === 'timeout' ? '请求超时' : '呀，系统开了点小差'
        reject({ err, errMsg })
      })
  })

axios.interceptors.request.use((config) => {
  config.baseURL = '/api'
  // if (config.params && config.params.isHelper) {
  //   config.baseURL = '/aiHelper'
  // } else if (config.params && config.params.isDrsp) {
  //   config.baseURL = '/drspPathApi'
  //   config.headers['Tenant-Id'] = '8448817429419896832'
  //   config.headers.token = 'eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9.eyJiYXNlNjRTZWNyZXQiOiJleUowYVcxbGMzUmhiWEFpT2pFM01USXlNVGN3TWpNeU9UUXNJblZ6WlhKSlpDSTZPRFEwT0RneE56UXlPVFUwT1RreU1ESTFObjA9IiwidGltZXN0YW1wIjoxNzEyMjE3MDIzMjk0LCJ1c2VySWQiOjg0NDg4MTc0Mjk1NDk5MjAyNTZ9.c6hWfUNotCD9TcGVnf6TGSAlfTxoCqFfIb6MABC5B7U'
  // } else {
  //   config.baseURL = '/api'
  // }
  // config.baseURL = TEST_URL
  //如果开启了加解密
  if (aesSwitch) {
    config.params = encrypt(config.params)
  }
  return config
})
