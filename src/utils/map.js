/*
 * @Descripttion: 高德地图相关东西
 * @Author: hehua
 * @Date: 2024-02-23 13:34:08
 * @LastEditors: hehua
 * @LastEditTime: 2024-05-15 13:55:05
 */

import systemApi from '../apis/system'

const mapUIUrl = 'https://webapi.amap.com/ui/1.1/main-async.js'

const limitLoadScript = 5 * 1000

let mapContent = null
let mapUiContent = null
let mapConfigCache = null

// 获取地图配置
const getMapConfig = async () => {
  if (mapConfigCache) {
    return mapConfigCache
  }
  try {
    const res = await systemApi.getMapConfig()
    if (res && res.jsKey && res.jsSecret) {
      mapConfigCache = {
        mapKey: res.jsKey,
        securityKey: res.jsSecret
      }
      return mapConfigCache
    }
    throw new Error('获取地图配置失败：返回数据格式错误')
  } catch (error) {
    console.error('获取地图配置失败:', error)
    throw error
  }
}

export const asyncMapContent = async () => {
  if (mapContent && mapUiContent) {
    return { map: mapContent, mapUi: mapUiContent }
  }

  // 先获取地图配置
  const config = await getMapConfig()
  const { mapKey, securityKey } = config

  // 设置高德安全密钥
  window._AMapSecurityConfig = {
    securityJsCode: securityKey
  }

  const mapUrl = `https://webapi.amap.com/maps?v=1.4.15&key=${mapKey}&callback=mapLoadCallback&plugin=AMap.Autocomplete,AMap.DistrictSearch,AMap.PlaceSearch,AMap.ToolBar,AMap.Geocoder`

  const asyncLoadMap = new Promise((resolve) => {
    window.mapLoadCallback = function () {
      mapContent = window.AMap
      resolve(mapContent)
    }
    const scriptNode = document.createElement('script')
    scriptNode.charset = 'utf-8'
    scriptNode.src = mapUrl
    document.head.appendChild(scriptNode)
  })

  const content = await Promise.race([
    asyncLoadMap,
    new Promise((resolve, reject) => {
      setTimeout(() => {
        reject('time out')
      }, limitLoadScript)
    })
  ])
  return content
}

export const asyncMapUi = async () => {
  const asyncMapUi = new Promise((resolve) => {
    const scriptNode = document.createElement('script')
    scriptNode.charset = 'utf-8'
    scriptNode.src = mapUIUrl
    scriptNode.onload = () => {
      mapUiContent = window.AMapUI
      resolve(mapUiContent)
    }
    document.head.appendChild(scriptNode)
  })
  const content = await Promise.race([
    asyncMapUi,
    new Promise((resolve, reject) => {
      setTimeout(() => {
        reject('time out')
      }, limitLoadScript)
    })
  ])
  return content
}
