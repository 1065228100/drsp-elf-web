<template>
  <div class="cooperation-info" v-if="tableData.length">
    <div class="info-header">
      <div class="title">合作信息</div>
      <el-button
        v-if="status === 'publish'"
        type="primary"
        class="direct-flow"
        @click="handleDirectPublish"
        v-hasPermission="'directCooperation'"
        >直接派单</el-button
      >
    </div>
    <div class="info-content">
      <el-table
        :data="tableData"
        style="width: 100%"
        :cell-style="{
          overflow: 'hidden'
        }"
      >
        <el-table-column label="申请日期" width="220">
          <template slot-scope="scope">
            <div class="date-column">
              <div class="cooperation-tag">{{ scope.row.cooperateStatusDesc }}</div>
              <span>{{ scope.row.createTime | filterTime }}</span>
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="approveProviderName" label="申请服务站" width="150"></el-table-column>
        <el-table-column prop="userName" label="申请人" width="100"></el-table-column>
        <el-table-column prop="cooperateBudget" label="申请价格" width="120">
          <template slot-scope="scope">
            <span class="price-text">{{ scope.row.cooperateBudget }}元</span>
          </template>
        </el-table-column>
        <el-table-column prop="remark" label="备注" show-overflow-tooltip>
          <template slot-scope="scope">
            {{ scope.row.remark || '--' }}
          </template>
        </el-table-column>
        <el-table-column label="操作" width="180" fixed="right">
          <template slot-scope="scope">
            <el-button type="text" @click="handleDetail(scope.row)">详情</el-button>
            <el-button
              type="text"
              v-if="status === 'publish'"
              @click="handleRemove(scope.row)"
              v-hasPermission="'directCooperation'"
              >去派单</el-button
            >
          </template>
        </el-table-column>
      </el-table>
      <Pagination
        :total="total"
        :pageNo.sync="currentPage"
        :pageSize.sync="pageSize"
        @pageChange="getCooperateList"
        padding="20px 20px 0 20px"
      />
    </div>

    <!-- 使用详情弹窗组件 -->
    <cooperation-detail
      :visible.sync="dialogVisible"
      :detail="currentDetail"
      @confirm="handleGoToFlow"
      @preview-image="previewImage"
      @success="handleSuccess"
    />

    <!-- 选择服务站派单弹窗 -->
    <select-service-station-dialog :orderNo="orderNo" :visible.sync="selectStationDialogVisible" />
  </div>
</template>

<script>
import dayjs from 'dayjs'
import CooperationDetail from './CooperationDetail.vue'
import SelectServiceStationDialog from './SelectServiceStationDialog.vue'
import { getCrowdSourcingOrderCooperateList, getCrowdSourcingOrderCooperateDetail } from '@/apis/outManage'
import Pagination from '@/components/pagination/index'
export default {
  name: 'CooperationInfo',
  components: {
    CooperationDetail,
    SelectServiceStationDialog,
    Pagination
  },
  props: {
    orderNo: {
      type: String,
      default: ''
    },
    status: {
      type: String,
      default: ''
    },
    applyFlag: {
      type: Boolean,
      default: false
    }
  },
  data() {
    return {
      dialogVisible: false,
      selectStationDialogVisible: false,
      currentDetail: {},
      tableData: [],
      currentPage: 1,
      total: 0,
      pageSize: 10
    }
  },
  created() {
    this.getCooperateList()
  },
  filters: {
    filterTime(value, format = 'YYYY-MM-DD HH:mm:ss') {
      return value ? dayjs(+value).format(format) : '--'
    }
  },
  computed: {},
  methods: {
    handleSuccess() {
      this.getCooperateList()
      this.$emit('success')
    },
    handleSizeChange(size) {
      this.currentPage = 1
      this.pageSize = size
      this.getCooperateList()
    },
    handleCurrentChange() {
      console.log('当前页：', this.currentPage)
      this.getCooperateList()
    },
    async handleDetail(row) {
      try {
        const res = await getCrowdSourcingOrderCooperateDetail({
          crowdSourcingOrderNo: this.orderNo,
          orderNo: row.orderNo
        })
        console.log(res)
        this.currentDetail = res
        this.dialogVisible = true
      } catch (error) {
        error.errMsg && this.$message.error(error.errMsg)
      }
    },
    async handleRemove(row) {
      try {
        await this.$confirm('确认要派单给该服务站吗？', '提示', {
          confirmButtonText: '确定',
          cancelButtonText: '取消',
          type: 'warning'
        })
        await dispatchCrowdSourcingOrder({
          crowdSourcingOrderNo: this.orderNo,
          tenantId: row.tenantId,
          providerId: row.id
        })
        this.$message.success('派单成功')
        this.$emit('success')
      } catch (error) {
        console.log(error)
        error.errMsg && this.$message.error(error.errMsg)
      }
    },
    handleGoToFlow(detail) {
      this.handleRemove(detail)
    },
    previewImage(url) {
      // 实现图片预览逻辑
    },
    // 处理直接派单按钮点击
    handleDirectPublish() {
      this.selectStationDialogVisible = true
    },
    // 处理服务站选择确认
    handleStationSelect(selectedStation) {
      console.log('选中的服务站：', selectedStation)
      // TODO: 调用后端API处理派单数据
      this.$message.success('派单成功')
    },
    // 获取合作列表
    async getCooperateList() {
      try {
        this.loading = true
        const { result, total } = await getCrowdSourcingOrderCooperateList({
          orderNo: this.orderNo,
          page: this.currentPage,
          pageSize: this.pageSize,
          apply: this.applyFlag ? true : null
        })

        console.log(result)
        this.tableData = result || []
        this.total = total
      } catch (error) {
        error.errMsg && this.$message.error(error.errMsg)
      }
    }
  }
}
</script>

<style scoped>
.cooperation-info {
  background-color: #fff;
  margin: 20px;
  padding: 20px;
  border-radius: 8px;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
}

.info-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  border-left: 4px solid #409eff;
  background-color: #f5f7fa;
  padding: 15px;
  border-radius: 0 4px 4px 0;
}

.info-header .title {
  font-size: 18px;
  font-weight: bold;
}

:deep(.el-table) {
  margin-top: 20px;
}

:deep(.el-table th) {
  background-color: #f5f7fa;
  color: #606266;
  font-weight: 500;
  text-align: center;
}

:deep(.el-table td) {
  text-align: center;
}

:deep(.el-button--text) {
  margin: 0 5px;
  padding: 0;
}

:deep(.el-button--text:hover) {
  color: #409eff;
}

.price-text {
  color: #ff0000;
}

.date-column {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
}

.cooperation-tag {
  background-color: #ff6b00;
  color: #fff;
  font-size: 12px;
  padding: 2px 15px;
  border-radius: 2px;
  transform: scale(0.9);
  position: absolute;
  z-index: 1;
  left: -15px;
  top: 5px;
  transform: rotate(-45deg);
}
.pagination {
  margin-top: 20px;
  text-align: right;
}
</style>
