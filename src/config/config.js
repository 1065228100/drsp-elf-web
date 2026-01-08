/* eslint-disable no-empty-label */
import { Themes, StorageList, XhrRespondeCode } from './enums'
import { XhrMethods, XhrContentTypes } from './enums'

/**
 * @2019/4/17
 * @author: huiming
 * desc:  该文件存放开发的一些配置
 */
export const theme = Themes.navy

/**
 * @2019/4/17
 * @author: huiming
 * desc:  左边菜单宽度
 */

export const sideWidth = '200px'

/**
 * @2019/4/17
 * @author: huiming
 * desc:  这个数据不能修改，想要修改则需要去修改  element-menu对应的css
 */
export const sideCloseWidth = '50px'

export const aesSwitch = false

export const aesKey = ''

export const appName = '派单运营平台'

export const appTitle = '派单运营平台'

// export const baseUrl = 'localhost:8780'

export const baseUrl = 'http://192.168.8.135:7004/' // 192.168.8.135

export const mockUrl = 'http://0.0.0.0:3002/api/'

export const userCache = StorageList.local

export const defaultMethods = XhrMethods.get

export const xhrLimitTimeout = 10000

export const successResCode = XhrRespondeCode.success

export const xhrDefaultType = XhrContentTypes.json
//上传单个文件接口
export const fileUploadUrl = '/drsp_operation/file/upload'
//上传多个文件接口
export const filesUploadUrl = '/drsp_operation/file/batch/upload'
