<template>
  <div></div>
</template>

<script>
import ApiPermission from '@/apis/permission'

function GetRequest(parameterName) {
  const urlSearchParams = new URLSearchParams(window.location.search)
  return urlSearchParams.get(parameterName)
}

function getUrlParams(key) {
  let url = window.location.href
  // 通过 ? 分割获取后面的参数字符串
  let urlStr = url.split('?')[1]
  // 创建空对象存储参数
  let obj = {}
  // 再通过 & 将每一个参数单独分割出来
  let paramsArr = urlStr.split('&')
  for (let i = 0, len = paramsArr.length; i < len; i++) {
    // 再通过 = 将每一个参数分割为 key:value 的形式
    let arr = paramsArr[i].split('=')
    obj[arr[0]] = arr[1]
  }
  return obj[key]
}

function getUrlParameter(paramName) {
  let url = window.location.href
  const urlObject = new URL(url)
  return urlObject.searchParams.get(paramName)
}
export default {
  name: 'MiddlePage',
  data() {
    return {
      moduleId: '',
      moduleName: '',
      isRefresh: false,
      onlyUrlList: ['/analyse'],
      preUrlMap: {
        dev: 'http://localhost:8081',
        test: 'https://tdrsp-operation.imyxg.com',
        pro: 'https://drsp-operation.imyxg.com'
      }
    }
  },
  beforeRouteLeave(to, from, next) {
    if (window.history.replaceState) {
      window.history.replaceState(null, null, window.location.href)
    }
    next()
  },
  computed: {},
  created() {
    window.history.pushState(null, null, window.location.href)
    window.addEventListener('popstate', this.onPopState)

    let preUrl = 'http://localhost:8081'
    const origin = window.location.origin
    if (origin == 'https://tdrsp-elf.imyxg.com') {
      preUrl = 'https://tdrsp-operation.imyxg.com'
    } else if (origin == 'https://drsp-elf.imyxg.com') {
      preUrl = 'https://drsp-operation.imyxg.com'
    }
    window.addEventListener('message', (event) => {
      if (event.origin == preUrl) {
        console.log(event.data.userInfo)
        localStorage.setItem('isShowScreen', event.data.isShowScreen)
        localStorage.setItem('userInfo', JSON.stringify(event.data.userInfo)) // 用户信息
      }
    })
  },
  beforeDestroy() {
    window.removeEventListener('popstate', this.onPopState)
  },
  mounted() {
    this.fromJzyd = getUrlParams('fromJzyd')
    this.pcUrl = getUrlParams('pcUrl')
    let token = getUrlParams('token')
    this.$store.dispatch('LogBackByToken', token)
    let tenantId = getUrlParams('tenantId')
    this.moduleId = getUrlParams('moduleId')
    localStorage.setItem('moduleId', this.moduleId)
    let orgId = getUrlParams('orgId')
    this.$store.dispatch('SetOrgNumId', orgId)
    this.moduleName = getUrlParams('moduleName')
    this.$store.dispatch('SetmoduleName', decodeURIComponent(this.moduleName))
    this.isRefresh = getUrlParams('isRefresh') === 'true'
    // 金鼎页面内嵌 隐藏侧边栏
    let hiddenSidebar = getUrlParams('hiddenSidebar')
    // orgCode
    let orgCode = getUrlParams('orgCode')
    this.$store.dispatch('SetOrgCode', orgCode)
    // 存store 金鼎页面内嵌 隐藏侧边栏
    this.$store.dispatch('SetHiddenSidebar', hiddenSidebar)
    this.$store.dispatch('SetFromJzyd', this.fromJzyd)
    if (!this.isRefresh) {
      localStorage.removeItem('lastPage')
    }
    let lastPage = localStorage.getItem('lastPage')
    if (lastPage) {
      for (let i = 0; i < this.onlyUrlList.length; i++) {
        if (lastPage.includes(this.onlyUrlList[i])) {
          lastPage = lastPage.split('?')[0]
        }
      }
    }
    this.$store.dispatch('SetTenantId', tenantId)
    this.$store.dispatch('clearTags').then(() => {
      if (this.isRefresh && lastPage) {
        this.hideLoading()
        this.$router.replace({
          path: lastPage
        })
      } else {
        this.getFirstPage()
      }
    })
  },
  methods: {
    onPopState(e) {
      if (this.$route.path == '/middlePage') {
        window.history.go(-1)
      }
    },
    hideLoading() {
      if (document.getElementById('drsp-loading')) {
        document.getElementById('drsp-loading').style.display = 'none'
      }
    },
    getFirstPage() {
      let param = {
        moduleId: this.moduleId,
        clientType: 'PC'
      }
      ApiPermission.userModuleAccessInfo(param)
        .then((res) => {
          if (res.accessTreeList) {
            this.$store.dispatch('SetAccessTreeList', res.accessTreeList)
            let routePath = this.getPagePath(res.accessTreeList)
            this.hideLoading()
            if (this.pcUrl) {
              console.log('this.pcUrl', decodeURIComponent(this.pcUrl))
              const path = decodeURIComponent(this.pcUrl)
              this.$router.replace({ path })
            } else {
              this.$router.replace({ path: routePath })
            }
          } else {
            this.$router.replace('/401')
          }
        })
        .catch((err) => {})
    },
    getPagePath(paths) {
      let result = ''
      result += this.formatLinkPath(paths[0].linkPath)
      if (paths[0].children && paths[0].children.length > 0) {
        result += this.formatLinkPath(paths[0].children[0].linkPath)
      }
      return result
    },
    formatLinkPath(linkPath) {
      if (linkPath == '/') {
        return ''
      }
      // 如果linkPath以/开头，则直接返回
      if (linkPath.startsWith('/')) {
        return linkPath
      } 
      // 否则在linkPath前面添加/
      return `/${linkPath}`
      
    }
  }
}
</script>
<style lang="scss"></style>
