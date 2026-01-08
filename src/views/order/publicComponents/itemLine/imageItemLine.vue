<!--
 * @Descripttion: 各个工单详情内查阅图片的item组件
 * @Author: hehua
 * @Date: 2024-07-08 14:17:11
 * @LastEditors: hehua
 * @LastEditTime: 2024-07-24 15:13:29
-->
<template>
  <div>
    <ModuleLine :titleWidth="titleWidth" :label="label" customize>
      <span v-if="showUrls && showUrls.length"> 共{{ showUrls.length }}张，点击图片可放大查看 </span>
      <span v-else>暂无图片</span>
    </ModuleLine>
    <OrderImages
      v-if="showUrls && showUrls.length"
      class="module-images"
      :style="`margin-left:${imageMarginLeft}px`"
      :images="showUrls"
    />
  </div>
</template>
<script>
import ModuleLine from './index.vue'
import OrderImages from './OrderImages.vue'
export default {
  name: 'ImageModuleLine',
  props: {
    label: String,
    isUrls: {
      type: Boolean,
      default: true
    },
    urls: {
      type: Array,
      default: () => []
    },
    imageMarginLeft: {
      type: Number,
      default: 83
    },
    titleWidth: {
      type: Number,
      default: 82
    }
  },
  components: { ModuleLine, OrderImages },
  computed: {
    showUrls() {
      if (this.isUrls) {
        return this.urls
      } else {
        return this.urls.map((item) => item.url || item.item.uri)
      }
    }
  }
}
</script>
