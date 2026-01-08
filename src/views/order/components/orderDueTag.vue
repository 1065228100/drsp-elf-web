<template>
  <el-tag
    type="success"
    v-if="
      overdueStatus === OrderDueStatus.COMPLETE_IN_TIME.prop || overdueStatus === OrderDueStatus.COMPLETE_OVER_TIME.prop
    "
    size="small"
    >耗时{{ overdueDays | absNu }}天</el-tag
  >
  <el-tag v-else-if="overdueStatus === OrderDueStatus.UN_COMPLETE_IN_TIME.prop" size="small">
    已进行{{ overdueDays | absNu }}天
  </el-tag>
  <el-tag v-else size="small" type="danger">逾期{{ overdueDays | absNu }}天</el-tag>
</template>

<script>
import { OrderDueStatus } from '../../../config/enums'

export default {
  name: 'orderDueTag',
  data() {
    return {
      OrderDueStatus
    }
  },
  props: {
    overdueStatus: String,
    overdueDays: Number | String
  }
}
</script>

<style scoped></style>
