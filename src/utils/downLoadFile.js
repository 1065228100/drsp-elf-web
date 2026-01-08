//下载文件
import { Loading, Message } from 'element-ui'
import Env from '@/utils/env'
import { getSignAuth } from '@/script/ajax'
import { repair } from '@/config/apis'
import store from "@/store"
export default async (url, fileName = 'file', method = 'GET', data) => {
  let instance = Loading.service({ text: 'loading', background: 'rgba(0, 0, 0, 0.2)' })
  let token = store.getters.token || ''
  const signAuth = getSignAuth(repair.repairOrderExport)
  await fetch(url, {
    method: method,
    headers: {
      'content-Type': 'application/json',
      token,
      'Tenant-Id': store.getters.tenantId,
      tenant_key: Env.getTenant_key(),
      tenantOrigin: encodeURIComponent(Env.isDev() ? 'https://telf.imyxg.com' : window.location.origin),
      auth: signAuth.auth,
      sign: signAuth.sign
    },
    body: JSON.stringify(data)
  })
    .then((res) => {
      if (res.status === 200) {
        res
          .blob()
          .then((blob) => {
            if (blob.type === 'application/json') {
              let reader = new FileReader();
              reader.readAsText(blob, 'utf-8');//这时候你的msg字段是blob类型的，不能直接用，所以数据类型要先转回来
              reader.onload = () => {//这里是处理异步，其他方式用不了，这里很关键
                let { msg } = JSON.parse(reader.result);//转回来是json类型，再转一次
                Message.error(msg); //弹出错误提示
                instance.close()
              }
            } else {
              let url = window.URL.createObjectURL(blob)
              instance.close()
              let a = document.createElement('a')
              a.setAttribute('href', url)
              a.setAttribute('download', fileName)
              a.click()
              window.URL.revokeObjectURL(url)
            }
          })
          .catch(() => {
            instance.close()
          })
        return res
      }
      instance.close()
      Message.error('抱歉,发生网络错误')
      return Promise.reject({})

    })
    .catch(() => {
      instance.close()
    })

}
