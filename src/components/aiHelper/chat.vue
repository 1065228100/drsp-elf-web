<template>
  <div class="chat-container">
    <div v-if="showVoiceInputPrompt" class="speech-input-overlay">
      <div class="speech-input-modal">
        <p>正在进行语音输入...</p>
      </div>
    </div>

    <div id="noSpeakInput">未检测到语音输入!</div>
    <div class="chat-header" :style="{backgroundImage: `url(${require(`./imgs/head.png`)})`}">
      <img class="icon" :src="require('./imgs/icon.png')">
      <div class="aiName">安小亿</div>
      <div class="titleName">亿安防后台助手</div>
      <img class="close" :src="require('./imgs/close.png')" @click="closeChat">
    </div>
    <message :loading="loading" :openTime="openTime" ref="message"/>
    <div class="chat-input">
      <div>
        <textarea
          placeholder="请输入您的问题"
          v-model="message"
          @onkeydown="sendMessage"
          @keydown="handleKeyDown"
          maxlength="100"
        />
      </div>
      <div style="text-align: right;">
        <svg-icon class="speakIcon" icon-class="speak" @click="startSpeechRecognition"/>
        <span class="sendIntro">按Ctrl+Enter发送</span>
        <button
          class="clearBtn"
          size="small"
          :class="loading?'button-disabled':''"
          @click="clearMessage"
        >清空</button>
        <button
          class="sendBtn"
          size="small"
          :class="loading?'button-disabled':''"
          @click="sendMessage"
        >发送</button>
      </div>
    </div>
  </div>
</template>

<script>
import message from './message.vue'
import apiAiHelper from '@/apis/aiHelper'
import Utils from '@/utils'
export default {
  data() {
    return {
      message: '',
      openTime: '',
      loading: false,
      showVoiceInputPrompt: false
    }
  },
  components: { message },
  props: {},
  watch: {},
  mounted() {},
  computed: {},
  methods: {
    handleKeyDown(event) {
      if (event.ctrlKey && event.key === 'Enter') {
        event.preventDefault()
        this.sendMessage()
      }
    },
    initData() {
      if (!this.openTime) {
        let time = Utils.timeFormat(new Date(), 'YYYY-MM-DD HH:mm:ss')
        this.openTime = time
        let msg = { id: new Date().getTime(), sender: 'ai', text: '你好，有什么可以帮助你的？', timestamp: time }
        this.$refs.message.addMessage(msg)
      } else {
        this.openTime = Utils.timeFormat(new Date(), 'YYYY-MM-DD HH:mm:ss')
        this.$refs.message.showHistory = false
      }
      this.message = ''
      this.loading = false
    },
    closeChat() {
      this.$emit('closeChat')
    },
    clearMessage() {
      if (this.loading) {
        return
      }
      this.message = ''
    },
    sendMessage() {
      if (this.loading) {
        return
      }
      if (this.message.trim() === '') {
        this.$message.warning('请输入消息内容!')
        return
      }
      let time = Utils.timeFormat(new Date(), 'YYYY-MM-DD HH:mm:ss')
      let msg = { id: new Date().getTime(), sender: 'user', text: this.message, timestamp: time }
      this.$refs.message.addMessage(msg)
      let params = {
        query: this.message,
        knowledge_base_name: 'ZheAnXie',
        top_k: 3,
        score_threshold: 0.5,
        history: [],
        stream: false,
        model_name: 'chatglm3-6b',
        temperature: 0.95,
        max_tokens: 10000,
        prompt_name: '小亿'
      }
      this.message = ''
      this.loading = true
      apiAiHelper
        .getKnowledgeBaseChat(params)
        .then((res) => {
          let time = Utils.timeFormat(new Date(), 'YYYY-MM-DD HH:mm:ss')
          let msg = {
            id: new Date().getTime(),
            sender: 'ai',
            text: res.answer,
            timestamp: time
          }
          this.$refs.message.addMessage(msg)
          this.loading = false
        })
        .catch((err) => {})
    },
    showNoSpeakInput() {
      const noSpeakInput = document.getElementById('noSpeakInput')
      noSpeakInput.style.opacity = 1
      setTimeout(() => {
        noSpeakInput.style.opacity = 0
      }, 2000)
    },
    startSpeechRecognition() {
      this.showVoiceInputPrompt = true
      let recognition = null
      if ('SpeechRecognition' in window || 'webkitSpeechRecognition' in window) {
        // SpeechRecognition is supported, proceed with your code
        recognition = new (window.SpeechRecognition || window.webkitSpeechRecognition)()
        // Your SpeechRecognition logic here
      } else {
        console.error('SpeechRecognition is not supported in this browser.')
      }
      console.log('recognition: ', recognition)

      // 设置语言（可选）
      recognition.lang = 'zh-CN'

      // 开始语音识别
      recognition.start()

      // 监听语音识别结果
      recognition.onresult = (event) => {
        console.log('event: ', event)
        const transcript = event.results[0][0].transcript
        console.log('transcript: ', transcript)
        this.message += transcript
      }

      // 监听语音识别错误
      recognition.onerror = (event) => {
        console.error('Speech recognition error:', event.error)
        this.showNoSpeakInput()
      }

      // 监听语音识别结束
      recognition.onend = () => {
        console.log('Speech recognition ended.')
        // 在语音识别结束后执行一些操作，如果需要的话
        this.showVoiceInputPrompt = false
      }
    }
  }
}
</script>

<style scoped lang="scss">
.chat-container {
  width: 400px;
  height: 600px;
  background: #ffffff;
  box-shadow: 0px 0px 8px 0px rgba(0, 0, 0, 0.07);
  border-radius: 6px;
  position: fixed;
  bottom: 0;
  right: 20px;
}

.chat-header {
  height: 93px;
  width: 100%;
  background-size: 100% 100%;
}

.chat-header {
  .icon {
    left: 0;
    top: 0;
    position: absolute;
    width: 90px;
    height: 106px;
  }
  .close {
    position: absolute;
    width: 16px;
    height: 16px;
    right: 16px;
    top: 16px;
    cursor: pointer;
  }
  .aiName {
    font-size: 16px;
    font-family: PingFangSC-Medium;
    color: #ffffff;
    line-height: 22px;
    position: absolute;
    left: 88px;
    top: 26px;
  }
  .titleName {
    font-size: 12px;
    font-family: PingFangSC-Regular, PingFang SC;
    font-weight: 400;
    color: #ffffff;
    line-height: 17px;
    position: absolute;
    left: 88px;
    top: 51px;
  }
}

.chat-messages {
  height: 200px;
  overflow-y: auto;
  padding: 10px;
}

.chat-input {
  padding: 10px;
  border-top: 1px solid #ddd;
}
.chat-input textarea {
  resize: none;
  border: none;
  height: 50px;
  width: 100%;
}
.chat-input input {
  margin-right: 10px;
  padding: 8px;
  border: 1px solid #ddd;
  border-radius: 4px;
}

.chat-input {
  padding: 10px;
  height: 100px;
}

.chat-input button {
  padding: 5px 10px;
  box-sizing: border-box;
}

.sendIntro {
  color: #999;
  font-size: 12px;
  font-family: PingFangSC-Regular, PingFang SC;
  margin-right: 5px;
}

.chat-input .clearBtn {
  background-color: #fff;
  color: #666;
  border: 1px solid #ccc;
  border-radius: 4px;
  cursor: pointer;
  margin-right: 5px;
}

.chat-input .clearBtn:hover {
  background-color: #f9f9f9;
}

.clearBtn.button-disabled {
  cursor: not-allowed !important;
  background-color: #f3f3f3 !important;
}

.chat-input .sendBtn {
  background-color: #5897ff;
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
}

.chat-input .sendBtn:hover {
  background-color: #007bff;
}

.sendBtn.button-disabled {
  cursor: not-allowed !important;
  background-color: #76b8ff !important;
}

.speakIcon {
  cursor: pointer;
  float: left;
  margin-top: 7px;
  color: #999;
  &:hover {
    color: #76b8ff;
  }
}

.speech-input-overlay {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(0, 0, 0, 0.5); /* semi-transparent black overlay */
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 100;
}

.speech-input-modal {
  background: #fff;
  padding: 20px;
  border-radius: 8px;
}

#noSpeakInput {
  position: fixed;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  padding: 10px;
  background-color: white;
  color: #333;
  border-radius: 5px;
  opacity: 0;
  transition: opacity 0.5s ease-in-out;
  box-shadow: 0px 0px 8px 0px rgba(0, 0, 0, 0.1);
  z-index: 50;
  transition: all 0.5s;
}
</style>
