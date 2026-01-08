<template>
  <el-tag :size="size" :style="{ backgroundColor: statusColor, color: '#fff', borderColor: 'unset' }">
    {{ statusLabel }}
  </el-tag>
</template>

<script>
import { orderStatusTagMap } from '@/utils/enum'

export default {
  name: 'OrderStatusTag',
  props: {
    status: {
      type: String,
      required: true
    },
    size: {
      type: String,
      default: 'small'
    }
  },
  computed: {
    statusColor() {
      return orderStatusTagMap[this.status] ? orderStatusTagMap[this.status].color : '#000'
    },
    statusLabel() {
      return orderStatusTagMap[this.status] ? orderStatusTagMap[this.status].label : '未知状态'
    }
  }
}
</script>

<style scoped></style>
