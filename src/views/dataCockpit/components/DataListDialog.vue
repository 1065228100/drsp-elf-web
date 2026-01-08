<template>
  <el-dialog
    v-loading="loading"
    :close-on-click-modal="false"
    :close-on-press-escape="false"
    class="DataListDialog"
    width="923px"
    :visible="dialogVisible"
    :before-close="closed"
  >
    <!-- 自定义title -->
    <div slot="title" class="dialog-title">
      <p class="title">查看更多</p>
    </div>
    <!-- 导出 -->
    <div class="export_list">
      <div>数据列表</div>
      <el-button type="primary" size="mini" @click="exportExcel">导出</el-button>
    </div>

    <el-table :data="gridData" border height="283px">
      <el-table-column property="customerName" label="网点名称"></el-table-column>
      <el-table-column property="repairOrderNum" width="100" label="维修单数"></el-table-column>
      <el-table-column property="inspectOrderNum" width="100" label="巡检单数"></el-table-column>
      <el-table-column property="matterOrderNum" width="100" label="事项单数"></el-table-column>
      <el-table-column property="projectOrderNum" width="100" label="工程单数"></el-table-column>
      <el-table-column property="orderNum" width="100" label="全部单数"></el-table-column>
    </el-table>
    <!-- 分页 -->
    <div class="page-pagination">
      <div>共 {{ total }} 条</div>
      <el-pagination
        @size-change="handleSizeChange"
        @current-change="handleCurrentChange"
        :current-page="currentPage"
        :page-sizes="[10, 20, 30, 40]"
        :page-size="10"
        layout="prev, pager, next, sizes"
        :total="total"
      >
      </el-pagination>
    </div>
  </el-dialog>
</template>

<script>
import dataCockpit from '@/apis/dataCockpit'
import downLoadFile from '@/utils/downLoadFile'
export default {
  name: 'DataListDialog',
  components: {},
  props: {
    dialogVisible: {
      type: Boolean,
      default: false,
    },
    currentPage: {
      type: Number,
      default: 1,
    },
    parentParams: {
      type: Object,
      default: () => {},
    },
  },
  data() {
    return {
      gridData: [],
      queryParams: {
        pageNo: 1,
        pageSize: 10,
      },
      total: 0,
      loading: false,
    }
  },
  computed: {},
  watch: {
    dialogVisible(newVal) {
      if (newVal) {
        this.$set(this.queryParams, 'pageNo', 1)
        this.allCustomerOrderList()
      }
    },
    parentParams: {
      deep: true,
      handler(newVal, oldVal) {
        const { startTime, endTime } = newVal
        this.queryParams = { ...this.queryParams, startTime, endTime }
      },
    },
  },
  created() {},
  methods: {
    async allCustomerOrderList() {
      try {
        this.loading = true
        this.queryParams = { ...this.queryParams, ...this.parentParams, calcTotalFlag: false }
        const { result, total } = await dataCockpit.customerRankingListAPI(this.queryParams)
        this.total = total
        this.gridData = result
      } catch (error) {
        error.errMsg && this.$message.error(error.errMsg)
      } finally {
        this.loading = false
      }
    },
    handleSizeChange(val) {
      console.log(`每页 ${val} 条`)
      this.queryParams.pageSize = val
      this.allCustomerOrderList()
    },
    handleCurrentChange(val) {
      console.log(`当前页: ${val}`)
      this.queryParams.pageNo = val
      this.allCustomerOrderList()
    },
    closed() {
      this.$emit('closedDialog', false)
    },
    exportExcel() {
      // const queryParams = JSON.parse(JSON.stringify(this.queryParams))
      // queryParams.pageNo = 1
      // queryParams.pageSize = 10000 || this.total
      downLoadFile('/api/drsp_elf/order/stat/customer/trend/export', '网点工单排行表.xlsx', 'POST', {
        ...this.queryParams,
        pageNo: 1,
        pageSize: 10000,
      })
      console.log(this.queryParams)
    },
  },
}
</script>

<style scoped lang="scss">
.title {
  width: 72px;
  height: 25px;
  font-weight: 600;
  font-size: 18px;
  color: rgba(0, 0, 0, 0.9);
  line-height: 25px;
  text-align: left;
  font-style: normal;
  position: relative;

  &::after {
    position: absolute;
    top: 5px;
    left: -10px;
    content: '';
    width: 4px;
    height: 16px;
    background-color: #317dff;
  }
}
.DataListDialog {
  .export_list {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 21px;

    font-family: PingFangSC, PingFang SC;
    font-weight: 500;
    font-size: 16px;
    color: #121315;
    line-height: 22px;
    text-align: left;
    font-style: normal;
  }
  .page-pagination {
    display: flex;
    align-items: center;
    justify-content: space-between;

    font-family: PingFangSC, PingFang SC;
    font-weight: 400;
    font-size: 14px;
    color: rgba(34, 34, 34, 0.9);
    line-height: 20px;
    text-align: left;
    font-style: normal;
    margin-top: 20px;
    margin-bottom: 30px;
  }
}
</style>
<style lang="scss">
.DataListDialog {
  .el-dialog__header {
    border-bottom: 1px solid #f0f2f5 !important;
  }
  .el-table {
    width: 875px !important;

    background: #ffffff !important;
    border-radius: 8px 8px 0px 0px !important;
  }
  // .el-pagination {
  //   margin-top: 20px;
  //   margin-bottom: 30px;
  // }

  .el-dialog__body {
    padding-top: 20px;
  }
}
</style>
