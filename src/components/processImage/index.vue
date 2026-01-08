<template>
  <div class="process-image-component">
    <template v-for="(item, index) in processList">
      <div :key="index">
        <div class="line">
          <span class="title">{{ item.name }}:</span>
          <span v-if="item.attachList && item.attachList.length">
            共{{ (item.attachList && item.attachList.length) || 0 }}张, 点击图片可放大查看
          </span>
          <span v-else>——</span>
        </div>
        <div class="images">
          <order-images :images="item.attachList || []" />
        </div>
      </div>
    </template>
  </div>
</template>

<script>
import OrderImages from '../orderImages/index'
export default {
  name: 'processImage',
  components: { OrderImages },
  props: {
    processList: {
      type: Array,
      default: () => []
    }
  }
}
</script>

<style scoped lang="scss">
.process-image-component {
  .line {
    padding: 10px 0;
    line-height: 18px;
    display: flex;
    .title {
      width: 80px;
    }
  }
  .images {
    padding-left: 80px;
  }
}
</style>
