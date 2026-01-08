<template>
  <el-dialog
    title="跟踪流程"
    :visible.sync="dialogVisible"
    custom-class="contentSettingDialog"
    :close-on-click-modal="false"
    append-to-body
    width="480px"
  >
    <flowTree :flowList="orderEventList"/>
  </el-dialog>
</template>

<script>
import ApiOrder from '@/apis/order'
import flowTree from '@/components/flowTree/index'
export default {
  name: 'operationRepairModuleDetail',
  props: ['orderDetail', 'orderNo'],
  components: {
    flowTree
  },
  data() {
    return {
      dialogVisible: false,
      orderEventList: []
    }
  },
  computed: {},
  methods: {
    initData() {
      this.dialogVisible = true
      ApiOrder.orderEvents({ orderNo: this.orderNo })
        .then((res) => {
          this.orderEventList = res.result
        })
        .catch((e) => {
          this.$log.error(e)
          this.pageLoading = false
          e.errMsg && this.$message.error(e.errMsg)
        })
    }
  }
}
</script>

<style scoped lang="scss">
@import '../allEngineering/style/orderDetailModule';
</style>
