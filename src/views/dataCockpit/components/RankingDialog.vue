<template>
  <el-dialog
    :close-on-click-modal="false"
    :close-on-press-escape="false"
    class="RankingDialog"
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
      <el-radio-group v-model="viewType" @input="handleCurrentChange(1)">
        <el-radio label="">全部排行</el-radio>
        <el-radio :label="1">只看设备类型维修排行</el-radio>
        <el-radio :label="2">只看设备故障类型维修排行</el-radio>
        <el-radio :label="3">只看网点维修排行</el-radio>
      </el-radio-group>
      <el-button type="primary" size="mini" @click="exportExcel">导出</el-button>
    </div>
    <el-table :data="gridData" border height="283px" v-loading="loading">
      <el-table-column
        :key="viewType + 1"
        v-if="viewType === 3 || viewType === ''"
        property="customerName"
        label="网点名称"
      ></el-table-column>
      <el-table-column
        :key="viewType + 2"
        v-if="viewType === 1 || viewType === ''"
        property="deviceName"
        label="设备类型"
      ></el-table-column>
      <el-table-column
        :key="viewType + 3"
        v-if="viewType === 2 || viewType === ''"
        property="faultTypeName"
        label="设备故障类型"
      ></el-table-column>
      <el-table-column property="repairNum" label="维修次数"></el-table-column>
    </el-table>
    <!-- 分页 -->
    <div class="page-pagination">
      <div>共 {{ total }} 条</div>
      <el-pagination
        @size-change="handleSizeChange"
        @current-change="handleCurrentChange"
        :current-page="queryParams.pageNo"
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
import downLoadFile from '@/utils/downLoadFile'
import dataCockpit from '@/apis/dataCockpit'
export default {
  name: 'RankingDialog',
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
      viewType: 3,
      queryParams: {
        pageNo: 1,
        pageSize: 10,
        queryTimeType: 6, // 创建时间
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
        this.equipmentRepairListAPI()
      }
    },
  },
  created() {},
  methods: {
    handleSizeChange(val) {
      this.queryParams.pageSize = val
      console.log(`每页 ${val} 条`)
      this.equipmentRepairListAPI()
    },
    handleCurrentChange(val) {
      console.log(`当前页: ${val}`)
      this.queryParams.pageNo = val
      this.equipmentRepairListAPI()
    },
    closed() {
      this.$emit('closedDialog', false)
    },
    exportExcel() {
      let ExcelName = '全部维修排行表'
      // switch (this.viewType) {
      //   case 1:
      //     ExcelName = '设备类型维修排行表'
      //     break
      //   case 2:
      //     ExcelName = '设备故障类型维修排行表'

      //     break
      //   case 3:
      //     ExcelName = '网点维修排行表'
      //     break
      // }
      // equipment/repair/list/export 导出
      downLoadFile('/api/drsp_elf/order/stat/equipment/repair/list/export', ExcelName + '.xlsx', 'POST', {
        ...this.queryParams,
        pageNo: 1,
        pageSize: 10000,
      })
    },
    // equipmentRepairListAPI
    async equipmentRepairListAPI() {
      try {
        this.loading = true
        const queryParams = { ...this.queryParams, ...this.parentParams, viewType: this.viewType }
        const { result, total } = await dataCockpit.equipmentRepairListAPI(queryParams)
        this.gridData = result
        this.total = total
      } catch (error) {
        error.errMsg && this.$message.error(error.errMsg)
      } finally {
        this.loading = false
      }
    },
  },
}
</script>

<style scoped lang="scss">
.RankingDialog {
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
.RankingDialog {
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
}
</style>
<style lang="scss">
.RankingDialog {
  .el-dialog__header {
    border-bottom: 1px solid #f0f2f5 !important;
  }
  .el-table {
    width: 875px !important;

    background: #ffffff !important;
    border-radius: 8px 8px 0px 0px !important;
  }
  .el-pagination__total {
    margin-right: 322px;
  }
  .el-dialog__body {
    padding-top: 20px;
  }
}
</style>
