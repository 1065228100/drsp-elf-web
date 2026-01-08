<template>
  <div class="module-title-line" :style="{ width: `${width}px` }">
    <span class="title" :style="{ width: `${labelWidth}px` }">{{ label }}：</span>
    <span v-if="!customize" class="cont">{{ cont || '--' }}</span>
    <slot name="customize" v-else></slot>
    <slot></slot>
  </div>
</template>

<script>

export default {
  props: {
    width: {
      type: [Number, String],
      default: 300
    },
    labelWidth: {
      type: [Number, String],
      default: 82
    },
    label: String,
    cont: String,
    customize: {
      type: Boolean,
      default: false
    },
  },
}
</script>
<style lang='scss' scoped>
.module-title-line {
  padding: 10px 40px 10px 0;
  display: flex;
  align-items: flex-start;

  .cont {
    flex: 1;
    word-break: break-all;
  }
}
</style>