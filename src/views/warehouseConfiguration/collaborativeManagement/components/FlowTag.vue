<template>
  <el-tag :size="size" :style="{ backgroundColor: statusColor, color: '#fff', borderColor: 'unset' }">
    {{ statusLabel }}
  </el-tag>
</template>

<script>
import { transferOrderStatusList } from '@/utils/enum'

export default {
  name: 'ReceiptTag',
  components: {},
  props: {
    status: {
      required: true
    },
    typeList: {
      type: Object,
      default: () => transferOrderStatusList
    },
    size: {
      type: String,
      default: 'small'
    }
  },
  data() {
    return {}
  },
  computed: {
    statusColor() {
      return this.typeList[this.status] ? this.typeList[this.status].color : '#000'
    },
    statusLabel() {
      return this.typeList[this.status] ? this.typeList[this.status].label : '未知状态'
    }
  },
  watch: {},
  created() {},
  methods: {}
}
</script>

<style scoped></style>
