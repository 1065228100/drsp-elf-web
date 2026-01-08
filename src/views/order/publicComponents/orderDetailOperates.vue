<template>
  <div class="order-detail-operates-component">
    <template v-if="handles">
      <slot></slot>
      <!-- 2.8.2-工单预览 -->
      <el-button
        key="preview-order"
        size="small"
        v-hasPermission="'previewOrder'"
        v-if="previewOrder"
        type="primary"
        @click="previewOrderFn"
        >预览下载</el-button
      >
      <!-- 2.8.2-工单预览 -->
      <el-button
        key="performance-revise"
        v-if="finishStatus"
        v-hasPermission="'performanceRevise'"
        size="small"
        type="primary"
        @click="tapOperate('performanceRevise')"
        >绩效修订</el-button
      >
      <el-button
        v-for="item in handles"
        size="small"
        :disabled="item.disabled && (settled || disabledExtStatus)"
        :key="item.key"
        :type="item.type"
        @click="tapOperate(item.key)"
        >{{ item.label }}</el-button
      >
    </template>
  </div>
</template>

<script>
export default {
  name: 'orderDetailOperates',
  props: {
    handles: {
      type: Array,
      default: () => []
    },
    finishStatus: {
      type: Boolean,
      default: false
    },
    // 预览工单
    previewOrder: {
      type: Boolean,
      default: false
    },
    settled: {
      type: Boolean,
      default: false
    },
    //
    extStatus: {
      type: String,
      default: ''
    }
  },
  computed: {
    disabledExtStatus() {
      console.log(['READY_REVISE', 'REJECTED'].includes(this.extStatus))
      return ['READY_REVISE', 'REJECTED'].includes(this.extStatus)
    }
  },
  methods: {
    tapOperate(key) {
      this.$emit('tapOperate', key)
    },
    // 预览工单
    previewOrderFn() {
      this.$emit('previewOrderFn')
    }
  }
}
</script>

<style scoped lang="scss">
.order-detail-operates-component {
  margin-top: 20px;
  margin-right: 30px;
  // position: absolute;
  // top: 80px;
  // right: 30px;
  // height: 40px;
  // width: 600px;
  text-align: right;
}
</style>
