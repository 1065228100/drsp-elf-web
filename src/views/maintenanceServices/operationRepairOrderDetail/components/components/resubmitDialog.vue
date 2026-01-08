<template>
  <el-dialog title="重新提交" :visible.sync="dialogVisible" custom-class="contentSettingDialog"
    :close-on-click-modal="false" append-to-body>
    <createForm ref="createForm" api="repairOrderResubmit" :orderNo="orderNo" :successInfo="successInfo" />
    <div class="operation--container">
      <el-button type="primary" @click="tapSubmit">提交</el-button>
      <el-button @click="dialogVisible = false">取消</el-button>
    </div>
  </el-dialog>
</template>

<script>
import createForm from '@/views/maintenanceServices/operationRepairOrderCreate/createForm.vue'
export default {
  name: 'repairCreate',
  components: { createForm },
  props: ['orderNo'],
  data() {
    return {
      dialogVisible: false,
      successInfo: {
        msg: '报修重新提交成功',
        path: '/repairOrder/operationRepairOrder'
      }
    }
  },
  computed: {},
  mounted() { },
  methods: {
    initData() {
      this.dialogVisible = true
      setTimeout(() => {
        this.$refs.createForm.getInitialData()
      })
    },
    tapSubmit() {
      this.$refs.createForm.tapSubmit()
    }
  }
}
</script>
<style scoped lang="scss">
.operation--container {
  display: inline-block;
  margin-left: 120px;
}
</style>