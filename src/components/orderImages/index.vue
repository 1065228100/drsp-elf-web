<template>
  <div class="order-images-component">
    <media-viewer :url-list="images.map(item => item.url)"/>
  </div>
</template>

<script>
import MediaViewer from "@/components/mediaViewer"
export default {
  name: 'orderImages',
  components: {MediaViewer},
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
    itemWidth: {
      type: Number,
      default: 150
    },
    itemHeight: {
      type: Number,
      default: 80
    }
  }
}
</script>

<style scoped lang="scss">
.order-images-component {
  display: flex;
  flex-wrap: wrap;
  padding: 10px 0;
  .image-item {
    margin-right: 20px;
    margin-bottom: 20px;
  }
}
</style>
