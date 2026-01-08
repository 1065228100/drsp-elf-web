<template>
  <div class="order-detail-operates-component">
    <slot></slot>
    <template v-if="handles">
      <el-button v-for="item in handles" size="small" :key="item.key" :type="item.type"
        @click="tapOperate(item.key)">{{ item.label }}</el-button>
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
    }
  },
  methods: {
    tapOperate(key) {
      this.$emit('tapOperate', key)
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
