//这个是提取手机验证码的发送
const VERIFY_WAIT_TIME = 60

export const initTimeCount = function() {
  return {
    active: false,
    waitTime: VERIFY_WAIT_TIME,
    timer: null
  }
}
export const timeCountDown = function(obj) {
  if (obj && !obj.active) {
    obj.waitTime = VERIFY_WAIT_TIME
    obj.active = true
    obj.timer = setInterval(() => {
      if (obj.waitTime > 1 && obj.waitTime <= VERIFY_WAIT_TIME) {
        obj.waitTime--
      } else {
        obj.active = false
        clearInterval(obj.timer)
        obj.timer = null
      }
    }, 1000)
  }
  return {
    //为什么不直接返回obj  因为 计算属性兼听不到其变化
    timer: obj.timer,
    active: obj.active,
    waitTime: obj.waitTime
  }
}
