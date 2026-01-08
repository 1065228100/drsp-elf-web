<!--
 * @Descripttion: 各个工单详情内查阅图片的item组件
 * @Author: hehua
 * @Date: 2024-07-08 14:17:11
 * @LastEditors: hehua
 * @LastEditTime: 2024-07-08 14:20:45
-->
<template>
  <div>
    <ModuleLine :label="label" customize>
      <span v-if="urls && urls.length">
        共{{ urls.length }}张，点击图片可放大查看
      </span>
      <span v-else>暂无图片</span>
    </ModuleLine>
    <OrderImages v-if="urls && urls.length" class="module-images" :images="urls" />
  </div>

</template>

<script>
import ModuleLine from "./moduleLine.vue"
import OrderImages from '@/components/orderImages/image'

export default {
  name: 'ImageModuleLine',
  props: {
    label: String,
    urls: {
      type: Array,
      default: () => []
    }
  },
  components: { ModuleLine, OrderImages },
}
</script>
<style lang='scss' scoped>
.module-images {
  margin-left: 83px;
}
</style>