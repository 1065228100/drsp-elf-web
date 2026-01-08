<template>
  <div class="progress-total-tag-component" :style="componentStyle">
    <span class="progress-total-label">{{ progressTotalLabel }}</span>
    <span v-if='!isEmpty(progressTotalCount)' class="progress-total-count" style="margin-left: 6px;position: relative;top: -1px;">({{ progressTotalCount }})</span>
  </div>
</template>

<script>
export default {
  name: 'progressTotalTag',
  props: {
    progressTotalLabel: String,
    progressTotalCount: Number,
    componentStyle: {
      default: {}
    }
  },
  methods: {
    isEmpty(val) {
      return val === '' || val === null || val === undefined
    }
  }
}
</script>
<style scoped lang="scss">
.progress-total-tag-component {
  padding: 6px 15px;
  font-size: 12px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  background: #f1f5fd;
  color: #037afe;
  border-radius: 7px;
  border: solid 1px #037afe;
}
</style>
