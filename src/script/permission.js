// permission.js
export default {
  install(Vue) {
    // 指令写法
    Vue.directive('hasPermission', {
      inserted(el, binding, vnode) {
        const meta = (vnode.context.$route && vnode.context.$route.meta) || {}
        const permissions = meta.permissions || []
        const value = binding.value
        if (!value) return

        if (!permissions.includes(value)) {
          // 保持微任务逻辑，避免初始挂载时找不到 parentNode
          Promise.resolve().then(() => {
            if (!el.parentNode) {
              el.style.display = 'none'
            } else {
              el.parentNode.removeChild(el)
            }
          })
        }
      }
    })

    // 方法写法
    Vue.prototype.$hasPermission = function (code) {
      if (!code) return false
      const meta = (this.$route && this.$route.meta) || {}
      const permissions = meta.permissions || []
      return permissions.includes(code)
    }
  }
}
