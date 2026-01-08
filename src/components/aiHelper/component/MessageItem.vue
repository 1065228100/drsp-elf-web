<template>
  <div>
    <div id="copySuccessMessage">复制成功!</div>
    <div v-if="message.sender === 'ai'" class="ai-message">
      <div class="aiIcon">安</div>
      <div class="messageWord">
        <template v-if="type!=='loading'">
          {{ message.text }}
          <div class="clipBox" @click="clipWord(message.text)">
            <i class="el-icon-copy-document"></i>
          </div>
          <div
            v-if="message.text && message.text.length > 5"
            class="voiceBox"
            @click="playWord(message.text)"
          >
            <svg-icon icon-class="voice"/>
          </div>
        </template>
        <template v-else>
          <div class="loading-container">
            <div class="loading"></div>
          </div>
        </template>
      </div>
    </div>
    <div v-if="message.sender === 'user'" class="user-message">
      <div class="messageWord">
        {{ message.text }}
        <div class="clipBox" @click="clipWord(message.text)">
          <i class="el-icon-copy-document"></i>
        </div>
        <div
          v-if="message.text && message.text.length > 5"
          class="voiceBox"
          @click="playWord(message.text)"
        >
          <svg-icon icon-class="voice"/>
        </div>
      </div>
      <img :src="require('../imgs/yi.png')" class="message-icon">
    </div>
  </div>
</template>

<script>
export default {
  props: {
    message: {
      type: Object,
      required: true
    },
    type: {}
  },
  methods: {
    clipWord(word) {
      const textarea = document.createElement('textarea')
      textarea.value = word
      document.body.appendChild(textarea)
      textarea.select()
      document.execCommand('copy')
      document.body.removeChild(textarea)
      this.showCopySuccessMessage()
    },
    showCopySuccessMessage() {
      const copySuccessMessage = document.getElementById('copySuccessMessage')
      copySuccessMessage.style.opacity = 1
      setTimeout(() => {
        copySuccessMessage.style.opacity = 0
      }, 2000)
    },
    playWord(text) {
      const synthesis = window.speechSynthesis
      const utterance = new SpeechSynthesisUtterance(text)
      synthesis.speak(utterance)
    }
  }
}
</script>

<style scoped lang="scss">
.ai-message {
  .icon {
    width: 30px;
    height: 30px;
    border-radius: 50%;
    margin-right: 10px;
  }
  .aiIcon {
    width: 36px;
    height: 36px;
    border-radius: 50%;
    background: #5893ff;
    text-align: center;
    line-height: 36px;
    font-size: 12px;
    font-family: PingFangSC-Medium;
    color: #ffffff;
    display: inline-block;
    vertical-align: top;
  }
  .messageWord {
    display: inline-block;
    background: #f1f7ff;
    position: relative;
    border-radius: 4px;
    line-height: 20px;
    padding: 10px;
    font-size: 14px;
    font-family: PingFangSC-Regular, PingFang SC;
    font-weight: 400;
    color: #333333;
    margin-left: 5px;
    text-align: left;
    max-width: calc(100% - 46px);
    &:hover {
      .clipBox {
        display: block;
      }
      .voiceBox {
        display: block;
      }
    }
  }
}

.user-message {
  text-align: right;
  cursor: pointer;
  .message-icon {
    width: 36px;
    height: 36px;
    display: inline-block;
    vertical-align: top;
  }
  .messageWord {
    display: inline-block;
    background: #5897ff;
    position: relative;
    border-radius: 4px;
    line-height: 20px;
    padding: 10px;
    font-size: 14px;
    font-family: PingFangSC-Regular, PingFang SC;
    font-weight: 400;
    color: #ffffff;
    margin-right: 5px;
    vertical-align: top;
    text-align: left;
    max-width: calc(100% - 46px);
    &:hover {
      .clipBox {
        display: block;
      }
      .voiceBox {
        display: block;
      }
    }
  }
}

.loading {
  border: 1px solid #f3f3f3;
  border-top: 1px solid #5897ff;
  border-radius: 50%;
  width: 10px;
  height: 10px;
  animation: spin 1s linear infinite;
}

@keyframes spin {
  0% {
    transform: rotate(0deg);
  }
  100% {
    transform: rotate(360deg);
  }
}

.clipBox {
  display: none;
  position: absolute;
  right: 5px;
  top: 5px;
  cursor: pointer;

  margin-left: 0.5rem;
  user-select: none;
  color: #666;
  width: 22px;
  height: 22px;
  padding: 1px 0 0;
  text-align: center;
  background: #fcfcfc;
  border-radius: 6px;
  box-sizing: border-box;
}

.voiceBox {
  display: none;
  position: absolute;
  right: 32px;
  top: 5px;
  cursor: pointer;

  margin-left: 0.5rem;
  user-select: none;
  color: #666;
  width: 22px;
  height: 22px;
  padding: 1px 0 0;
  text-align: center;
  background: #fcfcfc;
  border-radius: 6px;
  box-sizing: border-box;
}

#copySuccessMessage {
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
