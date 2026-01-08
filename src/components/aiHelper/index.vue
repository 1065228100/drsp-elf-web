<template>
  <div
    id="ai-assistant"
    class="ai-assistant"
    @mouseover="showAssistant"
    @mouseleave="hideAssistant"
    :style="{top: aiBodyStyle.top}"
  >
    <div :class="isShowImage?'showImage':'hideImage'">
      <div v-if="visible" class="assistant-content">
        <span class="info">安防助手小亿在此，</span>
        <span @click="openDialog" class="ask">
          去提问
          <i class="el-icon-arrow-right"></i>
        </span>
        <div class="triangle-down"></div>
      </div>
      <div
        class="aiBody"
        :style="{backgroundImage: `url(${require(`./imgs/${imagePath}.png`)})`}"
        @mousedown="startDrag"
        @mousemove="drag"
        @mouseup="stopDrag"
      ></div>
      <transition name="fade">
        <chat ref="chat" @closeChat="dialogVisible=false" v-show="dialogVisible" class="fade-box"/>
      </transition>
    </div>
  </div>
</template>

<script>
import Utils from '@/utils'
import chat from './chat.vue'
export default {
  name: 'AiHelper',
  data() {
    return {
      visible: false,
      dialogVisible: false,
      throttleTimer: null,
      dragging: false,
      initialPosition: { x: 0, y: 0 },
      aiBodyStyle: {
        top: `${document.body.offsetHeight - 200}px`
      }
    }
  },
  components: { chat },
  props: {},
  watch: {},
  mounted() {},
  computed: {
    isShowImage() {
      return this.visible || this.dialogVisible
    },
    imagePath() {
      if (this.isShowImage) {
        return 'show'
      }
      return 'hide'
    }
  },
  methods: {
    showAssistant() {
      this.visible = true
    },

    hideAssistant() {
      this.visible = false
    },
    openDialog() {
      this.dialogVisible = true
      this.$refs.chat.initData()
    },
    startDrag(event) {
      this.dragging = true
    },
    drag(event) {
      if (this.dragging) {
        const deltaY = event.clientY
        if (deltaY - 66 > 25 && deltaY - 66 + 130 < document.body.offsetHeight) {
          this.aiBodyStyle = {
            top: `${deltaY - 66}px`
          }
        }
      }
    },
    stopDrag() {
      this.dragging = false
    }
  }
}
</script>

<style scoped lang="scss">
.ai-assistant {
  position: fixed;
  right: 0;
  width: 156.8px;
  height: 171.2px;
  z-index: 2000;
  .showImage {
    right: 0px;
    bottom: 25px;
    width: 115.2px;
    position: absolute;
    transition: right 0.3s;
    .aiBody {
      width: 115.2px;
      height: 139.2px;
      background-size: 100% 100%;
      cursor: pointer;
    }
  }
  .hideImage {
    width: 156.8px;
    height: 171.2px;
    right: -76px;
    bottom: 2px;
    position: absolute;
    .aiBody {
      width: 156.8px;
      height: 171.2px;
      background-size: 100% 100%;
      cursor: pointer;
    }
  }
}

.assistant-content {
  display: none;
  -moz-user-select: none;
  -khtml-user-select: none;
  user-select: none;
}

.ai-assistant .assistant-content {
  display: block;
  height: 36px;
  padding-left: 10px;
  background: #ffffff;
  line-height: 36px;
  box-shadow: 0px 0px 8px 0px rgba(0, 0, 0, 0.1);
  width: 180px;
  position: absolute;
  top: -24px;
  right: 23px;
  .info {
    font-size: 12px;
    font-family: PingFangSC-Regular, PingFang SC;
    font-weight: 400;
    color: #222222;
    line-height: 17px;
  }
  .ask {
    font-size: 12px;
    font-family: PingFangSC-Regular, PingFang SC;
    font-weight: 400;
    color: #2888ff;
    line-height: 17px;
    cursor: pointer;
  }
  .triangle-down {
    width: 0;
    height: 0;
    border-left: 5px solid transparent;
    border-right: 5px solid transparent;
    border-top: 5px solid #fff; /* 控制三角形的颜色 */
    position: absolute;
    top: 36px;
    right: 30px;
  }
}

.dialog {
  margin-top: 10px;
  padding: 10px;
  border-top: 1px solid #eee;
}

.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.5s;
}
.fade-enter, .fade-leave-to /* .fade-leave-active 在Vue 2.1.8+ */ {
  opacity: 0;
}
</style>
