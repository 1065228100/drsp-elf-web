/* eslint-disable no-empty-label,no-mixed-spaces-and-tabs */
import { theme, sideWidth, appName, sideCloseWidth, appTitle } from '../../config/config'

const app = {
  state: {
    sidebar: {
      opened: true,
      withoutAnimation: false
    },
    theme: theme,
    sideWidth,
    appName,
    appTitle,
    sideCloseWidth,
    keepAliveList: [
      '/order/orderList/repairOrderList',
      '/order/orderList/inspectionOrderList',
      '/order/orderList/itemOrderList',
      '/order/orderList/EngineeringOrder',
      '/engineeringProjectSetting/engineeringProjectManage',
      '/engineeringProjectSetting/servicePlanManage',
      '/engineeringProjectSetting/monitorProcess',
      '/system/timeliness'
    ]
  },
  mutations: {
    TOGGLE_SIDEBAR: (state) => {
      state.sidebar.opened = !state.sidebar.opened
      state.sidebar.withoutAnimation = false
    },
    CLOSE_SIDEBAR: (state, withoutAnimation) => {
      state.sidebar.opened = false
      state.sidebar.withoutAnimation = withoutAnimation
    },
    TOGGLE_DEVICE: (state, device) => {
      state.device = device
    },
    SET_SIZE: (state, size) => {
      state.size = size
    },
    SET_KEEPALIVELIST: (state, keepAliveList) => {
      state.keepAliveList = keepAliveList
    }
  },
  actions: {
    toggleSideBar({ commit }) {
      commit('TOGGLE_SIDEBAR')
    },
    closeSideBar({ commit }, { withoutAnimation }) {
      commit('CLOSE_SIDEBAR', withoutAnimation)
    },
    toggleDevice({ commit }, device) {
      commit('TOGGLE_DEVICE', device)
    },
    setSize({ commit }, size) {
      commit('SET_SIZE', size)
    },
    setKeepAliveList({ commit }, keepAliveList) {
      commit('SET_KEEPALIVELIST', keepAliveList)
    }
  },
  getters: {
    sidebarOpen: function (state) {
      return state.sidebar.opened
    },
    appTitle(state) {
      return state.appTitle
    }
  }
}

export default app
