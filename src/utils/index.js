/* eslint-disable no-empty-label */
import dayjs from 'dayjs'
import { userCache } from '../config/config'
import { StorageList } from '../config/enums'
import html2canvas from 'html2canvas'
import { jsPDF } from 'jspdf'

const DEFAULT_TIME_REG = 'YYYY-MM-DD HH:mm:ss'
const codeStr = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'
function getRandom(n, m) {
  return Math.floor(Math.random() * (m - n) + n)
}
export default {
  isJson: function (jsonStr) {
    if (typeof jsonStr === 'string') {
      try {
        JSON.parse(jsonStr)
        return true
      } catch (e) {
        return false
      }
    }
    return false
  },
  storage: () => {
    if (userCache === StorageList.Session) {
      return sessionStorage
    }
    return localStorage
  },
  sessionStorage: () => {
    return sessionStorage
  },
  getTimeWithStamp: (stamp) => {
    return new Date(Number(stamp))
  },
  tunefulParse: (jsonStr, defaultReturn) => {
    if (typeof jsonStr === 'string') {
      try {
        return JSON.parse(jsonStr)
      } catch (e) {
        // eslint-disable-next-line no-console
        console.error(jsonStr + ' is not a json')
      }
    }
    return defaultReturn || jsonStr
  },
  //根据时间戳和正则格式获取时间
  //格式 形如  'YYYY-MM-DD HH:mm:ss'
  stampFormat(stamp, reg = DEFAULT_TIME_REG) {
    stamp = Number(stamp)
    return dayjs(stamp).format(reg)
  },
  /**
   * @2019-07-22
   * @author: huimingchen
   * @params: time reg
   * desc: 该方法用于任何时间（字符串，dayjs对象 date对象 转成特定格式）
   */
  timeFormat(time, reg = DEFAULT_TIME_REG) {
    if (Number(time)) {
      time = Number(time)
    }
    if (!time) {
      return ''
    }
    return dayjs(time).isValid() ? dayjs(time).format(reg) : ''
  },
  getDateWithTime(time) {
    if (Number(time)) {
      time = Number(time)
    }
    return dayjs(time).isValid() ? dayjs(time).toDate() : ''
  },
  //这个是将一个时间戳转成时间段，最好但是默认为天
  durationFormat(stamp, unit = 'd') {
    let target = parseInt(stamp / (1000 * 60))
    let targetStr = (target % 60) + '分钟'
    target = parseInt(target / 60)
    if (unit === 'd' && target > 24) {
      targetStr = (target % 24) + '小时' + targetStr
      targetStr = parseInt(target / 24) + '天' + targetStr
    } else if (target) {
      targetStr = target + '小时' + targetStr
    }
    return targetStr
  },
  autoFixed(num, fixedLength = 2) {
    let copyNum = num
    if (typeof copyNum === 'string') {
      copyNum = parseFloat(copyNum)
    }
    if (typeof copyNum === 'number' && !isNaN(copyNum)) {
      return copyNum.toFixed(fixedLength)
    }
    return num
  },
  li2yuan(num) {
    if (typeof num === 'string') {
      num = parseFloat(num)
    }
    if (typeof num === 'number' && !isNaN(num)) {
      return num / 1000
    }
    return 0
  },
  yuan2li(num) {
    if (typeof num === 'string') {
      num = parseFloat(num)
    }
    if (typeof num === 'number' && !isNaN(num)) {
      return Math.floor(num * 1000)
    }
    return num
  },
  isFunction(obj) {
    return typeof obj === 'function'
  },
  targetValue(originValue, ...params) {
    if (typeof originValue === 'function') {
      return originValue(...params)
    }
    return originValue
  },
  //比较两个对象是否 '相同' 只比较第一层
  compare(obj, compareObj) {
    if (typeof obj !== 'object' || typeof compareObj !== 'object') {
      return false
    }
    if (Object.keys(obj).length !== Object.keys(compareObj).length) {
      return false
    }

    return !Object.keys(obj).some((keys) => obj[keys] !== compareObj[keys])
  },
  getFullAddress(address) {
    if (address) {
      return address.replace(new RegExp('\\$', 'g'), '')
    }
    return address
  },
  getFullAddress2(address) {
    if (address) {
      return address.replace(new RegExp('\\$', 'g'), '-')
    }
    return address
  },
  getPCAAddress(address) {
    if (address) {
      const addressList = address.split('$')
      addressList.pop()
      return addressList.join('')
    }
    return ''
  },
  getDetailAddress(address) {
    if (address) {
      return address.split('$').pop()
    }
    return ''
  },
  getDetailFullAddress(address) {
    if (address) {
      return address.split('$').join('-')
    }
    return ''
  },
  //比较两个对象不同的 key
  compareDiffKeys(obj, compareObj) {
    if (typeof obj !== 'object') {
      throw new Error('参数错误')
    }
    if (typeof compareObj !== 'object') {
      return Object.keys(obj)
    }
    const diffKeys = []
    Object.keys(obj).forEach((keys) => {
      if (typeof obj[keys] === 'object') {
        !this.compare(obj[keys], compareObj[keys]) && diffKeys.push(keys)
      } else {
        compareObj[keys] !== obj[keys] && diffKeys.push(keys)
      }
    })
    return diffKeys
  },
  //时间戳加 5位随机数
  getRandomCode() {
    let str = '' + new Date().valueOf()
    for (let i = 0; i < 5; i++) {
      let ran = getRandom(0, codeStr.length)
      str += codeStr.charAt(ran)
    }
    return str
  },
  //生成一个指定长度的随机数 这里用于 key的 生成
  getRandomKey(length = 10) {
    let str = ''
    for (let i = 0; i < length; i++) {
      let ran = getRandom(0, codeStr.length)
      str += codeStr.charAt(ran)
    }
    return str
  },
  isPicture(url) {
    let strFilter = '.jpeg|.gif|.jpg|.png|.bmp|.pic|.webp|'
    if (typeof url === 'string' && url.indexOf('.') > -1) {
      let p = url.lastIndexOf('.')
      let strPostfix = url.substring(p, url.length) + '|'
      strPostfix = strPostfix.toLowerCase()
      return strFilter.indexOf(strPostfix) > -1
    }
    return false
  },
  fileExamType(url, type) {
    //type 的传值为 .xxx, .xxxx, .xx
    if (!type) {
      return true
    }
    const typeArr = type.split(', ')
    for (let i = 0; i < typeArr.length; i++) {
      let reg = new RegExp('^.*\\' + typeArr[i] + '$')
      if (reg.test(url)) {
        return true
      }
    }
    return false
  },
  deepCopyWithFunctions(obj) {
    if (obj === null || typeof obj !== 'object') {
      return obj
    }
    let clone = Array.isArray(obj) ? [] : {}
    for (let key in obj) {
      if (obj.hasOwnProperty(key)) {
        if (typeof obj[key] === 'object' && obj[key] !== null) {
          clone[key] = deepCopyWithFunctions(obj[key])
        } else if (typeof obj[key] === 'function') {
          clone[key] = obj[key] // 将函数复制到新对象中
        } else {
          clone[key] = obj[key]
        }
      }
    }
    return clone
  }
}

// 深拷贝
export const deepCopy = (objc) => {
  if (objc == null) {
    return objc
  }
  const obj = JSON.stringify(objc) //  对象转成字符串
  const objCopy = JSON.parse(obj) //  字符串转成对象

  return objCopy
}

/**
   * 将HTML元素转换为PDF并下载
   * @param {HTMLElement} element - 要转换的DOM元素
   * @param {Object} options - 配置选项
   * @param {String} options.fileName - 下载的文件名，默认为 'download_当前时间戳.pdf'
   * @param {Number} options.scale - html2canvas的缩放比例，默认为2
   * @param {Boolean} options.useCORS - 是否允许跨域图片，默认为true
   * @param {Boolean} options.logging - 是否显示日志，默认为false
   * @param {Boolean} options.allowTaint - 是否允许加载跨域图片，默认为true
   * @param {Boolean} options.showSuccessMsg - 是否显示成功消息，默认为true
   * @param {Boolean} options.showLoadingMsg - 是否显示加载消息，默认为true
   * @param {Function} options.onSuccess - 成功回调
   * @param {Function} options.onError - 错误回调
   * @returns {Promise} - 返回Promise对象
   */
export function html2pdf(element, options = {}) {
    
  // 默认配置
  const defaultOptions = {
    fileName: `download_${new Date().getTime()}.pdf`,
    scale: 2,
    useCORS: true,
    logging: false,
    allowTaint: true,
    scrollY: 0,
    showSuccessMsg: true,
    showLoadingMsg: true,
    onSuccess: null,
    onError: null
  }
  
  // 合并配置
  const config = { ...defaultOptions, ...options }
  
  // 显示加载提示
  // if (config.showLoadingMsg && window.$message) {
  //   window.$message({
  //     message: '正在生成PDF，请稍候...',
  //     type: 'info'
  //   })
  // }
  
  return new Promise((resolve, reject) => {
    // 使用html2canvas将DOM元素渲染为Canvas
    html2canvas(element, {
      scale: config.scale,
      useCORS: config.useCORS,
      logging: config.logging,
      allowTaint: config.allowTaint,
      scrollY: config.scrollY
    }).then(canvas => {
      try {
        // 获取图像数据
        const imgData = canvas.toDataURL('image/jpeg', 1.0)
        
        // 创建jsPDF实例，设置为A4大小
        const pdf = new jsPDF({
          orientation: 'portrait', // 纵向
          unit: 'mm',
          format: 'a4'
        })
        
        // 计算图像尺寸以适应A4页面
        const pageWidth = pdf.internal.pageSize.getWidth()
        const pageHeight = pdf.internal.pageSize.getHeight()
        const imgWidth = pageWidth
        const imgHeight = (canvas.height * imgWidth) / canvas.width
        
        // 计算需要的页数
        const pageCount = Math.ceil(imgHeight / pageHeight)
        
        // 分页添加图像到PDF
        let heightLeft = imgHeight
        let position = 0
        
        for (let i = 0; i < pageCount; i++) {
          // 添加新页面，除了第一页
          if (i > 0) {
            pdf.addPage()
          }
          
          // 在PDF中添加图像，裁剪显示当前部分
          pdf.addImage(
            imgData, 
            'JPEG', 
            0, 
            i === 0 ? 0 : -position, // 第一页从0开始，后续页面需要偏移
            imgWidth, 
            imgHeight
          )
          
          // 更新剩余高度和位置
          heightLeft -= pageHeight
          position += pageHeight
        }
        
        // 下载PDF文件
        pdf.save(config.fileName)
        
        // 显示成功提示
        // if (config.showSuccessMsg && window.$message) {
        //   window.$message({
        //     message: 'PDF生成成功',
        //     type: 'success'
        //   })
        // }
        
        // 调用成功回调
        if (typeof config.onSuccess === 'function') {
          config.onSuccess(pdf)
        }
        
        resolve(pdf)
      } catch (error) {
        console.error('生成PDF出错:', error)
        
        // if (window.$message) {
        //   window.$message.error('生成PDF失败，请稍后重试')
        // }
        
        // 调用错误回调
        if (typeof config.onError === 'function') {
          config.onError(error)
        }
        
        reject(error)
      }
    }).catch(error => {
      console.error('渲染HTML出错:', error)
      
      // if (window.$message) {
      //   window.$message.error('生成PDF失败，请稍后重试')
      // }
      
      // 调用错误回调
      if (typeof config.onError === 'function') {
        config.onError(error)
      }
      
      reject(error)
    })
  })
}
