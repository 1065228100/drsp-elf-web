<template>
  <div class="canvas-dom">
    <div class="clear-sign">
      <span>请签名</span>
      <el-button type="text" @click="handleClearSign">取消</el-button>
    </div>
    <canvas
      ref="canvas"
      height="150"
      width="400"
      style="background: #f0f0f0"
      @mousedown="onEventStart"
      @mousemove.stop.prevent="onEventMove"
      @mouseup="onEventEnd"
      @touchstart="onEventStart"
      @touchmove.stop.prevent="onEventMove"
      @touchend="onEventEnd"
    >
    </canvas>
    <img v-if="imgUrl" :src="imgUrl" alt="签名" />
  </div>
</template>

<script>
export default {
  data() {
    return {
      imgUrl: '',
      painting: false,
      startX: 0,
      startY: 0
    }
  },
  mounted() {
    this.ctx = this.$refs.canvas.getContext('2d')
  },
  methods: {
    // 获取触发点相对被触发dom的左、上角距离
    getOffset(event) {
      let offset
      if (event.offsetX) {
        // pc端
        const { offsetX, offsetY } = event
        offset = [offsetX, offsetY]
      } else {
        // 移动端
        const { top, left } = this.$refs.canvas.getBoundingClientRect()
        const offsetX = event.touches[0].clientX - left
        const offsetY = event.touches[0].clientY - top
        offset = [offsetX, offsetY]
      }
      return offset
    },
    // 绘制起点
    onEventStart(event) {
      ;[this.startX, this.startY] = this.getOffset(event)
      this.painting = true
    },
    onEventMove(event) {
      if (this.painting) {
        const [endX, endY] = this.getOffset(event)
        this.paint(this.startX, this.startY, endX, endY, this.ctx)
        this.startX = endX
        this.startY = endY
      }
    },
    onEventEnd() {
      if (this.painting) {
        this.painting = false // 停止绘制
      }
    },
    // 判断画布是否为空
    isCanvasBlank(canvas) {
      const blank = document.createElement('canvas')
      blank.width = canvas.width
      blank.height = canvas.height
      return canvas.toDataURL() === blank.toDataURL()
    },
    // 保存为图片
    handleSaveImg() {
      if (this.isCanvasBlank(this.$refs.canvas)) {
        this.$message({
          type: 'warning',
          message: '当前签名为空'
        })
        return false
      }
      return this.$refs.canvas.toDataURL()
      // const el = document.createElement('a')
      // el.href = this.$refs.canvas.toDataURL()
      // el.download = '签名'
      // const event = new MouseEvent('click')
      // el.dispatchEvent(event)
    },
    // 清空画布
    handleClearSign() {
      this.ctx.clearRect(0, 0, this.$refs.canvas.width, this.$refs.canvas.height)
    },
    // 转为file格式
    dataURLtoFile(dataurl, filename) {
      const arr = dataurl.split(',')
      if (!arr.length) return
      const mime = arr[0].match(/:(.*?);/)
      if (mime) {
        const bstr = atob(arr[1])
        let n = bstr.length
        const u8arr = new Uint8Array(n)
        while (n--) {
          u8arr[n] = bstr.charCodeAt(n)
        }
        return new File([u8arr], filename, { type: mime[1] })
      }
    },
    // 画图函数
    paint(startX, startY, endX, endY, ctx) {
      ctx.beginPath()
      ctx.globalAlpha = 1
      ctx.lineWidth = 2
      ctx.strokeStyle = '#000'
      ctx.moveTo(startX, startY)
      ctx.lineTo(endX, endY)
      ctx.closePath()
      ctx.stroke()
    }
  }
}
</script>

<style scoped lang="less">
.canvas-dom {
  width: 100%;
  height: 100%;
  padding: 0 20px;
  background-color: #fff;
  border: 1px solid #e6e6e6;
  border-radius: 10px;
  canvas {
    border: 1px solid #e6e6e6;
  }

  header {
    display: flex;
    flex-flow: row nowrap;
    align-items: center;
    width: 100%;
    margin: 8px;

    .eraser-option {
      display: flex;

      label {
        white-space: nowrap;
      }
    }
  }
  .clear-sign {
    display: flex;
    align-items: center;
    justify-content: space-between;
  }
}
</style>
