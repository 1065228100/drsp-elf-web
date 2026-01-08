// import Env from './env'
//some business func
import { baseUrl, fileUploadUrl } from '../config/config'
import path from 'path'
import dayjs from 'dayjs'

export default {
  //获取单个上传文件路径
  getUploadUrl() {
    return path.join(baseUrl, fileUploadUrl)
  },
  fileListByImgUpload(imgUploadList) {
    if (Array.isArray(imgUploadList)) {
      return imgUploadList.map((item) => item.url)
    }
    return []
  },
  downloadFile(url) {
    if (Array.isArray(url)) {
      //如果批量下载
    } else if (typeof url === 'string') {
      window.open(url)
    }
  },
  beforeCurrentDay(date) {
    return dayjs(date).isBefore(dayjs(), 'day')
  }
}
