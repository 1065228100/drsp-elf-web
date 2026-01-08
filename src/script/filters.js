/* eslint-disable no-empty-label */

import Vue from 'vue'
import Utils from './../utils'

let filters = {
  stampFormat(stamp, reg) {
    return Utils.stampFormat(stamp, reg)
  },
  timeFormat(time, reg = 'HH:mm:ss') {
    return Utils.stampFormat(time, reg)
  },
  durationFormat(stamp, unit) {
    return Utils.durationFormat(stamp, unit)
  },
  dateFormat(time, reg = 'YYYY-MM-DD') {
    return Utils.stampFormat(time, reg)
  },
  li2yuan(num) {
    return Utils.li2yuan(num)
  },
  autoFixed(num, fixedLength = 2) {
    return Utils.autoFixed(num, fixedLength)
  },
  getPCAAddress(address) {
    return Utils.getPCAAddress(address)
  },
  getDetailAddress(address) {
    return Utils.getDetailAddress(address)
  },
  getFullAddress(address) {
    return Utils.getFullAddress(address)
  },
  getFullAddress2(address) {
    return Utils.getFullAddress2(address)
  },
  /**
   * @2019/4/21
   * @author: hm
   * desc: 保留多为小数,默认两位,也可以传一个参数保留多为
   */
  transNumber: function(value, decimalPrecision = 2) {
    if (!value || !Number(value)) {
      value = 0
      return value.toFixed(decimalPrecision)
    }
    return value.toFixed(decimalPrecision)
  },
  /**
   * @2019/4/21
   * @author: hm
   * desc: 将数字转换成 没三位一个逗号
   */
  toThousands(num) {
    let result = '',
      counter = 0
    num = (num || 0).toString()
    for (let i = num.length - 1; i >= 0; i--) {
      counter++
      result = num.charAt(i) + result
      if (!(counter % 3) && i !== 0) {
        result = ',' + result
      }
    }
    return result
  },
  absNu(num) {
    num = Number(num)
    if (num) {
      return Math.abs(num)
    }
    return num
  }
}

//因为 在vue对象中定义成 属性的话其子组件没法用，故而在此定义成全局的filter

for (let i in filters) {
  Vue.filter(i, filters[i])
}
