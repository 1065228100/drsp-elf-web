<template>
  <el-tag :color="curBack" :style="{ color: curColor, borderColor: curColor }" :size="size">{{ curLabel }}</el-tag>
</template>

<script>
export default {
  name: 'orderTag',
  props: {
    label: String,
    back: String,
    color: String,
    orderStatus: {
      type: Object,
      default: () => ({})
    },
    size: {
      type: String,
      default: 'small'
    }
  },
  computed: {
    curLabel() {
      return this.label ? this.label : this.orderStatus && this.orderStatus.label
    },
    curColor() {
      return this.color ? this.color : this.orderStatus && this.orderStatus.color
    },
    curBack() {
      return this.back ? this.back : this.orderStatus && this.orderStatus.tagBack
    }
  }
}
</script>

<style scoped></style>
