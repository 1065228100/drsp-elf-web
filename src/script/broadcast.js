export const BroadcastTypes = {
  updateClientTree: 'UPDATE_CLIENT',
  updateProviderTree: 'UPDATE_PROVIDER'
}

const broadcast = {
  /**
   * @2019/1/29
   * @author: huiming
   * @params: pluralable 是否可复数，如果未true，则表示一个事件可能会被多个监听到，为false表示新注册的同名事件会覆盖之前的
   * desc:  通过调用 broadcast.on 注册事件。其他页面都可以通过调用 broadcast.emit 触发该事件
   */
  on: function(name, fn, pluralable) {
    this._on(name, fn, pluralable, false)
  },

  // 通过调用 broadcast.once 注册的事件，在触发一次之后就会被销毁
  once: function(name, fn, pluralable) {
    this._on(name, fn, pluralable, true)
  },
  _on: function(name, fn, pluralable, once) {
    let eventData = broadcast.data
    let fnObj = { fn: fn, once: once }
    if (pluralable && Object.prototype.hasOwnProperty.call(eventData, 'name')) {
      eventData[name].push(fnObj)
    } else {
      eventData[name] = [fnObj]
    }
    return this
  },

  /**
   * @2019/1/29
   * @author: huiming
   * @params: name 表示事件名，data 表示传递给事件的参数
   * desc:  触发事件
   */
  emit: function(name, data, thisArg) {
    let fn, fnList, i, len
    thisArg = thisArg || null
    fnList = broadcast.data[name] || []
    for (i = 0, len = fnList.length; i < len; i++) {
      fn = fnList[i].fn
      fn.apply(thisArg, [data, name])
      if (fnList[i].once) {
        fnList.splice(i, 1)
        i--
        len--
      }
    }
    return this
  },
  data: {}
}

export default broadcast
