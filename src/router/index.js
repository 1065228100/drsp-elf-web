/* eslint-disable no-empty-label,no-mixed-spaces-and-tabs */
import Vue from 'vue'
import Router from 'vue-router'
import constRoutes from './constRoutes'
import store from '../store'

Vue.use(Router)
// const originalPush = Router.prototype.push
// Router.prototype.push = function push(location) {
//  return originalPush.call(this, location).catch(err => err)
// }
const pubRouter = ['/middlePage']
const router = new Router({
  mode: 'history',
  routes: constRoutes
})

router.beforeEach(async (to, from, next) => {
  if (to.path === '/middlePage') {
    next()
    return
  }

  localStorage.setItem('lastPage', to.fullPath)
  if (store.getters.token) {
    if (pubRouter.includes(to.path)) {
      next('/')
      return
    }
    if (!store.getters.hasSettingRoutes) {
      try {
        const accessTreeList = store.getters.accessTreeList
        if (accessTreeList.length === 0) {
          const accessedRoutes = await store.dispatch('InitRoutes', { type: 'provider' })
          router.addRoutes(accessedRoutes)
          next({ ...to })
        } else {
          const accessedRoutes = await store.dispatch('SetRoutes', { accessTreeList })
          router.addRoutes(accessedRoutes)
          next({ ...to })
        }
      } catch (error) {
        console.error('Failed to initialize routes:', error)
        next('/')
      }
    } else {
      document.title = to.meta && to.meta.title ? to.meta.title : store.getters.appTitle
      next()
    }
  } else if (pubRouter.includes(to.path)) {
    document.title = to.meta && to.meta.title ? to.meta.title : store.getters.appTitle
    next()
  } else {
    next()
  }
})

router.changeState = function (path, query, isReplace) {
  if (!path || typeof path !== 'string') {
    throw new Error('router pushState path must be string')
  }
  query = query || {}
  let querySearch = Object.keys(query)
    .map((keys) => `${keys}=${query[keys]}&`)
    .join('')
    .replace(/&*$/g, '')

  if (router.mode === 'hash') {
    isReplace
      ? history.replaceState(null, null, `/#${path}?${querySearch}`)
      : history.pushState(null, null, `/#${path}?${querySearch}`)
  } else {
    isReplace
      ? history.replaceState(null, null, `${path}?${querySearch}`)
      : history.pushState(null, null, `${path}?${querySearch}`)
  }
}

export default router
