<template>
  <div class="detailTag" :style="{ background: curColor }">{{ curLabel }}</div>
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

<style scoped>
.detailTag {
  border-radius: 4px 0px 8px 0px;
  width: 52px;
  height: 20px;
  line-height: 20px;

  font-family: PingFangSC-Regular, PingFang SC;
  font-weight: 400;
  font-size: 12px;
  color: #ffffff;
  text-align: left;
  font-style: normal;
  text-align: center;
  display: inline-block;
}
</style>
