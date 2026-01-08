<template>
  <div class="order-process-item-component" :style="{ width: width + 'px' }">
    <el-image style='height: 100%' fit="cover" class="process-img" :src="logo" />
  </div>
</template>

<script>
export default {
  name: 'orderProcessItem',
  props: {
    process: {
      type: String,
      //三个值，  success current achieve
      default: 'success'
    },
    width: {
      type: Number | String,
      default: 24
    }
  },
  computed: {
    logo() {
      if (this.process === 'achieve') {
        return '/static/imgs/process_achieve.png'
      } else if (this.process === 'current') {
        return '/static/imgs/process_current.png'
      }
      return '/static/imgs/process_success.png'
    }
  }
}
</script>

<style scoped lang="scss">
.order-process-item-component {
  position: absolute;
  top: 0;
  bottom: 0;
  width: 24px;
  overflow: hidden;
}
</style>
