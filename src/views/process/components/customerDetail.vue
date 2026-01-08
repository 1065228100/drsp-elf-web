<template>
  <div>
    <!-- 提示框 -->
    <el-dialog
      :visible.sync="dialogVisible"
      :close-on-click-modal="false"
      :title="`客户详情`"
      width="700px"
      :append-to-body="false"
      custom-class="contentSettingDialog"
    >
      <el-table
        ref="multipleTable"
        :data="tableData"
        border
        tooltip-effect="dark"
        style="width: 100%"
      >
        <el-table-column min-width="120" prop="name" label="名称"></el-table-column>
        <el-table-column min-width="120" prop="contact" label="联系人"></el-table-column>
        <el-table-column min-width="150" prop="contactTel" label="联系电话"></el-table-column>
        <el-table-column min-width="100" prop="finished" label="状态">
          <template slot-scope="scope">
            <span>{{ scope.row.finished ? '已完成' : '未完成' }}</span>
          </template>
        </el-table-column>
      </el-table>
    </el-dialog>
  </div>
</template>
<script>
import ApiCustomer from '@/apis/customer'

export default {
  components: {},

  data() {
    return {
      dialogVisible: false,
      tableData: []
    }
  },

  computed: {},

  methods: {
    // 进入维保计划管理界面
    detailsBtn() {
      this.$router.replace('/maintenance/servicePlanManage')
    },

    // 获取表格数据
    async getTableData(id) {
      this.tableData = []
      this.dialogVisible = true
      try {
        const { result } = await ApiCustomer.maintainPlanCustomerList({ maintainPlanId: id })
        this.tableData = result
      } catch (error) {
        this.$message.error(`获取表格数据出错: ${error}`)
      }
    }
  }
}
</script>
<style lang="scss" scoped>
</style>