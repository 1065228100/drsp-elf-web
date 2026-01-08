<template>
  <div class="message-container" id="message-container">
    <div
      v-if="hasHistory && !showHistory"
      @click="showHistory=true;scrollToBottom()"
      class="history-link"
    >
      <div class="divideLine"></div>
      <div class="showHistory">点击查看历史记录</div>
      <div class="divideLine"></div>
    </div>
    <div v-if="hasHistory && showHistory" class="chat-content">
      <div v-for="(message, index) in historyMessages" :key="message.id" class="message">
        <div
          v-if="index == 0 || (message.sender === 'user' && isShowTime(index, message, historyMessages))"
          class="time-content"
        >
          <div class="timeWord">{{ message.timestamp }}</div>
        </div>
        <MessageItem v-if="message.sender === 'ai'" :message="message"/>
        <MessageItem v-else :message="message"/>
      </div>
    </div>
    <div v-if="hasHistory && showHistory" class="history-footer">
      <div class="divideLine"></div>
      <div class="historyWord">以上为历史记录</div>
      <div class="divideLine"></div>
    </div>
    <div class="chat-content">
      <div v-for="(message, index) in newMessages" :key="message.id" class="message">
        <div
          v-if="index == 0 || (message.sender === 'user' && isShowTime(index, message, newMessages))"
          class="time-content"
        >
          <div class="timeWord">{{ message.timestamp }}</div>
        </div>
        <MessageItem v-if="message.sender === 'ai'" :message="message"/>
        <MessageItem v-else :message="message"/>
      </div>
    </div>
    <div class="chat-content" v-if="loading">
      <MessageItem type="loading" :message="loadingInfo"/>
    </div>
  </div>
</template>
<script>
import Utils from '@/utils'
import MessageItem from './component/MessageItem.vue'
export default {
  name: 'ChatContent',
  data() {
    return {
      messages: [],
      showHistory: false,
      loadingInfo: {
        sender: 'ai'
      }
    }
  },
  components: {
    MessageItem
  },
  props: ['openTime', 'loading'],
  computed: {
    historyMessages() {
      return this.messages.filter((x) => {
        return x.timestamp < this.openTime
      })
    },
    newMessages() {
      return this.messages.filter((x) => {
        return x.timestamp >= this.openTime
      })
    },
    hasHistory() {
      return this.historyMessages.length > 0
    }
  },
  methods: {
    isTimeDifferenceGreaterThanOneHour(time1, time2) {
      const date1 = new Date(time1)
      const date2 = new Date(time2)
      const timestamp1 = date1.getTime()
      const timestamp2 = date2.getTime()
      const timeDifference = Math.abs(timestamp1 - timestamp2)
      const oneHourInMilliseconds = 60 * 60 * 1000
      return timeDifference > oneHourInMilliseconds
    },
    isShowTime(index, message, messages) {
      if (index == 0) {
        return true
      }
      let nowTime = message.timestamp
      let lastTime = messages[index - 1].timestamp
      return this.isTimeDifferenceGreaterThanOneHour(nowTime, lastTime)
    },
    addMessage(data) {
      this.messages.push(data)
      this.scrollToBottom()
    },
    scrollToBottom() {
      setTimeout(() => {
        const myDiv = document.getElementById('message-container')
        this.scrollToBottomSlow(myDiv)
      }, 100)
    },
    scrollToBottomSlow(element, duration = 300) {
      const start = element.scrollTop
      const target = element.scrollHeight - element.clientHeight
      const change = target - start
      const startDate = new Date().getTime()
      function animateScroll() {
        const currentDate = new Date().getTime()
        const elapsedTime = currentDate - startDate
        element.scrollTop = easeInOut(elapsedTime, start, change, duration)
        if (elapsedTime < duration) {
          requestAnimationFrame(animateScroll)
        }
      }
      function easeInOut(t, b, c, d) {
        // 简单的缓动函数，可以根据需要选择其他更复杂的缓动函数
        t /= d / 2
        if (t < 1) return (c / 2) * t * t + b
        t--
        return (-c / 2) * (t * (t - 2) - 1) + b
      }
      animateScroll()
    }
  }
}
</script>
<style scoped lang="scss">
.message-container {
  width: 100%;
  margin: auto;
  padding: 20px;
  height: 407px;
  overflow-y: scroll;
}

.messageWord {
  cursor: pointer;
}

.history-link,
.history-footer {
  text-align: center;
  div {
    display: inline-block;
  }
  .divideLine {
    border-bottom: 1px solid #ececec;
    width: 114px;
    height: 1px;
    vertical-align: top;
    margin-top: 8px;
  }
  .showHistory {
    font-size: 12px;
    font-family: PingFangSC-Medium;
    color: #ff7358;
    line-height: 17px;
    margin: 0 5px;
    width: 100px;
    text-align: center;
  }
  .historyWord {
    font-size: 12px;
    font-family: PingFangSC-Medium;
    color: #cccccc;
    line-height: 17px;
    margin: 0 8px;
    width: 100px;
    text-align: center;
  }
}

.history-link,
.history-footer {
  text-align: center;
  margin-bottom: 10px;
  color: blue;
  cursor: pointer;
}

.time-content {
  text-align: center;
  margin-bottom: 10px;
  .timeWord {
    font-size: 12px;
    font-family: PingFangSC-Medium;
    color: #cccccc;
  }
}

.message {
  width: 100%;
  margin-bottom: 16px;
}


.timestamp {
  font-size: 0.8em;
  color: #888;
  margin-top: 2px;
}

.loading-container {
  display: flex;
  align-items: center;
  justify-content: center;
}

</style>