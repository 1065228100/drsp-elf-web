<template>
  <el-dialog
    title="验收信息"
    :visible.sync="show"
    width="800px"
    custom-class="contentSettingDialog"
    :close-on-click-modal="false"
  >
    <!-- 验收信息 -->
    <EvaluateInfo :orderDetail="orderDetail" />
  </el-dialog>
</template>

<script>
import EvaluateInfo from '@/views/order/publicComponents/evaluateInfo.vue'
export default {
  name: 'EvaluateInfoDialog',
  props: ['orderDetail'],
  components: { EvaluateInfo },
  data() {
    return {
      show: false
    }
  }
}
</script>
