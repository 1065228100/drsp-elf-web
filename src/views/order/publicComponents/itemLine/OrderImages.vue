<template>
  <div class="order-images-component">
    <el-image class="van-image" :style="`width: ${width}px;height: ${height}px;`" fit="cover"
      v-for="(item, index) in images" :key="index" :src="item" :preview-src-list="images">
    </el-image>
  </div>
</template>

<script>
export default {
  name: 'OrderImages',
  props: {
    images: {
      type: Array,
      default: () => []
    },
    fit: {
      type: String,
      default: 'cover'
    },
    showPreview: {
      type: Boolean,
      default: true
    },
    itemClassName: {
      type: String,
      default: ''
    },
    width: {
      type: Number,
      default: 80
    },
    height: {
      type: Number,
      default: 60
    }
  }
}
</script>

<style scoped lang="scss">
.order-images-component {
  width: 300px;
  display: flex;
  flex-wrap: wrap;
  padding: 10px 0;

  .van-image {
    margin-right: 12px;
    margin-bottom: 12px;
    object-fit: cover;
  }
}
</style>
