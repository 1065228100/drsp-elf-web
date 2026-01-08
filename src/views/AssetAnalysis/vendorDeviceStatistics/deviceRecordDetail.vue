<!-- 设备记录详细信息 -->
<template>
  <div>
    <backToLastPage ref="backToLastPage" title="设备仓库记录" :lastPageUrl="lastPageUrl" />
    <div class="device-record-detail app-container stock-detail-page contentSetting">
      <!-- 顶部统计信息 -->
      <div class="statistics-header">
        <div class="header-content">
          <div class="header-top">
            <div class="left-section">
              <div class="vendor-title">{{ warehouseName }}</div>
              <div class="vendor-info">
                <span>服务商: {{ tenantName }}</span>
              </div>
            </div>
          </div>
          <div class="inventory-stats">
            <div class="stat-box in-stock" @click="handleStock('IN')">
              <div class="stat-content">
                <div class="stat-value">{{ inNum }}</div>
                <div class="stat-label">入库</div>
              </div>
            </div>
            <div class="stat-box out-stock" @click="handleStock('OUT')">
              <div class="stat-content">
                <div class="stat-value">{{ outNum }}</div>
                <div class="stat-label">出库</div>
              </div>
            </div>
            <div class="stat-box stock-info" @click="warehouseDevice">
              <div class="stat-content">
                <div class="stat-value">{{ inventoryNum }}</div>
                <div class="stat-label">总库存</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- 筛选条件 -->
      <div class="filter-section">
        <el-form :inline="true" :model="filterForm" size="mini">
          <el-form-item label="选择日期范围：">
            <el-date-picker
              v-model="filterForm.dateRange"
              type="daterange"
              range-separator="至"
              start-placeholder="开始日期"
              end-placeholder="结束日期"
              format="yyyy-MM-dd"
              value-format="yyyy-MM-dd"
            />
          </el-form-item>
          <el-form-item label="设备类型：">
            <el-select clearable v-model="filterForm.deviceType" placeholder="全部类型">
              <el-option
                v-for="item in deviceTypes"
                :key="item.productId"
                :label="item.productName"
                :value="item.productId"
              />
            </el-select>
          </el-form-item>
          <el-form-item label="设备状态：">
            <el-select clearable v-model="filterForm.deviceStatus" placeholder="全部状态">
              <el-option v-for="item in deviceStatus" :key="item.value" :label="item.label" :value="item.value" />
            </el-select>
          </el-form-item>
          <el-form-item>
            <el-button type="primary" @click="handleSearch">筛选</el-button>
            <el-button @click="handleReset">重置</el-button>
          </el-form-item>
        </el-form>
      </div>

      <!-- 设备列表 -->
      <div class="device-list">
        <el-table :data="deviceList" style="width: 100%" v-loading="loading">
          <el-table-column prop="fixedAssetNum" label="固定资产编号" min-width="250" />
          <el-table-column prop="deviceName" label="设备名称" min-width="220" />
          <el-table-column prop="specification" label="设备型号" min-width="220" />
          <el-table-column prop="deviceSn" label="序列号" min-width="220" />
          <el-table-column prop="outInTime" label="操作时间" min-width="200">
            <template slot-scope="scope">
              {{ scope.row.outInTime | formatTimestamp }}
            </template>
          </el-table-column>
          <el-table-column prop="subTypeName" label="状态" min-width="120" />
          <el-table-column prop="customerOrgName" label="客户机构" min-width="120" />
          <el-table-column prop="customerTenantName" label="所属客户" min-width="220" />
          <el-table-column prop="warehouseName" label="仓库名称" min-width="120" />
          <el-table-column label="操作" width="120" fixed="right">
            <template slot-scope="scope">
              <el-button type="text" size="small" @click="handleViewDetail(scope.row)">查看详情</el-button>
            </template>
          </el-table-column>
        </el-table>

        <!-- 分页 -->
        <div class="pagination-container">
          <el-pagination
            @size-change="handleSizeChange"
            @current-change="handleCurrentChange"
            :current-page="pagination.currentPage"
            :page-sizes="[10, 20, 50, 100]"
            :page-size="pagination.pageSize"
            layout="total, sizes, prev, pager, next, jumper"
            :total="pagination.total"
          />
        </div>
      </div>

      <!-- 在库设备弹窗 -->
      <el-dialog
        custom-class="contentSettingDialog"
        title="在库设备详情"
        :visible.sync="warehouseDeviceDialogVisible"
        width="70%"
        :before-close="handleDialogClose"
      >
        <el-table :data="warehouseDeviceList" style="width: 100%" v-loading="warehouseDeviceLoading">
          <el-table-column prop="fixedAssetNum" label="固定资产编号" min-width="250" />
          <el-table-column prop="deviceName" label="设备名称" min-width="220" />
          <el-table-column prop="specification" label="设备型号" min-width="120" />
          <el-table-column prop="deviceSn" label="序列号" min-width="220" />
          <el-table-column prop="manufacturerName" label="制造厂商" min-width="120" />
          <el-table-column prop="statusName" label="设备状态" min-width="120" />
          <el-table-column prop="warehouseName" label="保管仓库" min-width="120" />
          <el-table-column prop="customerOrgName" label="所属机构" min-width="120" />
          <el-table-column label="操作" width="120" fixed="right">
            <template slot-scope="scope">
              <el-button type="text" size="small" @click="handleViewDetail(scope.row)">查看详情</el-button>
            </template>
          </el-table-column>
        </el-table>

        <!-- 弹窗内的分页 -->
        <div class="pagination-container">
          <el-pagination
            @size-change="handleWarehouseDeviceSizeChange"
            @current-change="handleWarehouseDeviceCurrentChange"
            :current-page="warehouseDevicePagination.currentPage"
            :page-sizes="[10, 20, 50, 100]"
            :page-size="warehouseDevicePagination.pageSize"
            layout="total, sizes, prev, pager, next, jumper"
            :total="warehouseDevicePagination.total"
          />
        </div>
      </el-dialog>
    </div>
  </div>
</template>

<script>
import backToLastPage from '@/components/backToLastPage/index'
import { mapGetters } from 'vuex'
import { getDeviceOutInPage, departmentList, getTenantKeyInfo, getWarehouseDevicePage } from '@/apis/assetManagement'
import dayjs from 'dayjs'

export default {
  name: 'DeviceRecordDetail',
  components: {
    backToLastPage
  },
  filters: {
    formatTimestamp(timestamp) {
      if (!timestamp) return '-'
      return dayjs(Number(timestamp)).format('YYYY-MM-DD HH:mm:ss')
    }
  },
  data() {
    return {
      loading: false,
      filterForm: {
        dateRange: [],
        deviceType: '',
        deviceStatus: ''
      },
      deviceTypes: [],
      deviceStatus: [
        { value: 'IN', label: '入库' },
        { value: 'OUT', label: '出库' }
      ],
      deviceList: [],
      pagination: {
        currentPage: 1,
        pageSize: 10,
        total: 0
      },
      tenantId: '',
      warehouseDeviceDialogVisible: false,
      warehouseDeviceList: [],
      warehouseDeviceLoading: false,
      warehouseDevicePagination: {
        currentPage: 1,
        pageSize: 10,
        total: 0
      }
    }
  },
  async created() {
    if (this.hiddenSidebar) {
      await this.getTenantKeyInfo() // 金鼎获取租户key信息
    }
    this.getDepartmentList() // 获取产品下拉列表
    this.fetchDeviceList() // 获取设备列表数据
  },
  activated() {
    this.fetchDeviceList() // 获取设备列表数据
  },
  computed: {
    ...mapGetters(['hiddenSidebar']),

    warehouseName() {
      return this.$route.query.warehouseName
    },
    warehouseId() {
      return this.$route.query.warehouseId
    },
    tenantName() {
      return this.$route.query.tenantName
    },
    outNum() {
      return this.$route.query.outNum
    },
    inNum() {
      return this.$route.query.inNum
    },
    inventoryNum() {
      return this.$route.query.inventoryNum
    },
    warehouseType() {
      return this.$route.query.warehouseType
    },
    customerOrgId() {
      return this.$route.query.customerOrgId
    },
    includeChildAll() {
      return this.$route.query.includeChildAll
    },
    lastPageUrl() {
      return this.hiddenSidebar ? '/vendorDeviceStatistics' : '/vendorDeviceStatistics/vendorDeviceStatistics'
    }
  },
  methods: {
    // 查询在库设备
    async warehouseDevice() {
      this.warehouseDeviceDialogVisible = true
      this.warehouseDeviceLoading = true
      try {
        const params = {
          pageNo: this.warehouseDevicePagination.currentPage,
          pageSize: this.warehouseDevicePagination.pageSize,
          warehouseId: this.warehouseId,
          beginTime: (this.filterForm.dateRange && this.filterForm.dateRange[0]) || '',
          endTime: (this.filterForm.dateRange && this.filterForm.dateRange[1]) || '',
          type: this.filterForm.deviceStatus,
          productId: this.filterForm.deviceType,
          tenantId: this.tenantId,
          warehouseType: this.warehouseType,
          includeChildAll: this.includeChildAll === 'true' ? true : false,
          customerOrgId: this.customerOrgId,
          warehouseType: this.warehouseType
        }

        const res = await getWarehouseDevicePage(params)
        this.warehouseDeviceList = res.result || []
        this.warehouseDevicePagination.total = res.total || 0
      } catch (error) {
        error.errMsg && this.$message.error(error.errMsg)
      } finally {
        this.warehouseDeviceLoading = false
      }
    },
    // 查询入库出库
    handleStock(type) {
      this.$set(this.filterForm, 'deviceStatus', type)
      this.handleSearch()
    },
    // 获取租户key信息
    async getTenantKeyInfo() {
      const res = await getTenantKeyInfo({ key: 'default_relation_tenant_id' })
      this.tenantId = res
    },
    // 获取产品下拉列表
    async getDepartmentList() {
      try {
        const res = await departmentList({
          tenantId: this.tenantId
        })
        this.deviceTypes = res || []
      } catch (error) {
        error.errMsg && this.$message.error(error.errMsg)
      }
    },
    // 获取设备列表数据
    async fetchDeviceList() {
      this.loading = true
      try {
        const params = {
          pageNo: this.pagination.currentPage,
          pageSize: this.pagination.pageSize,
          warehouseId: this.warehouseId,
          beginTime: (this.filterForm.dateRange && this.filterForm.dateRange[0]) || '',
          endTime: (this.filterForm.dateRange && this.filterForm.dateRange[1]) || '',
          type: this.filterForm.deviceStatus,
          productId: this.filterForm.deviceType,
          tenantId: this.tenantId,
          warehouseType: this.warehouseType,
          includeChildAll: this.includeChildAll === 'true' ? true : false,
          customerOrgId: this.customerOrgId
        }

        const res = await getDeviceOutInPage(params)

        this.deviceList = res.result || []
        this.pagination.total = res.total || 0
      } catch (error) {
        error.errMsg && this.$message.error(error.errMsg)
      } finally {
        this.loading = false
      }
    },

    // 查看详细记录
    viewDetailRecord() {
      // 实现查看详细记录逻辑
    },

    // 搜索
    handleSearch() {
      this.pagination.currentPage = 1
      this.fetchDeviceList()
    },

    // 重置
    handleReset() {
      this.filterForm = {
        dateRange: [],
        deviceType: '',
        deviceStatus: ''
      }
      this.handleSearch()
    },

    // 查看详情
    handleViewDetail(row) {
      this.handleDialogClose()
      const back = this.$route.fullPath
      this.$perHistory.push({
        key: this.$pathKeys.StockLedgerDetail,
        query: {
          deviceId: row.deviceId,
          back,
          customerQueryFlag: true,
          tenantId: this.tenantId
        }
      })
    },

    // 分页大小改变
    handleSizeChange(val) {
      this.pagination.pageSize = val
      this.fetchDeviceList()
    },

    // 当前页改变
    handleCurrentChange(val) {
      this.pagination.currentPage = val
      this.fetchDeviceList()
    },

    // 处理弹窗关闭
    handleDialogClose() {
      this.warehouseDeviceDialogVisible = false
      this.warehouseDeviceList = []
      this.warehouseDevicePagination = {
        currentPage: 1,
        pageSize: 10,
        total: 0
      }
    },

    // 弹窗内分页大小改变
    handleWarehouseDeviceSizeChange(val) {
      this.warehouseDevicePagination.pageSize = val
      this.warehouseDevice()
    },

    // 弹窗内当前页改变
    handleWarehouseDeviceCurrentChange(val) {
      this.warehouseDevicePagination.currentPage = val
      this.warehouseDevice()
    }
  }
}
</script>

<style lang="scss" scoped>
.device-record-detail {
  padding: 0 20px 20px;
  height: calc(100vh - 56px);
  overflow-y: auto;

  .statistics-header {
    margin-top: 18px;
    background: linear-gradient(to right, #ffffff, #f8f9fd);
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
    border-radius: 8px;
    margin-bottom: 20px;
    overflow: hidden;

    .header-content {
      padding: 24px;
    }

    .header-top {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      margin-bottom: 24px;

      .left-section {
        .vendor-title {
          font-size: 24px;
          color: #2c3e50;
          font-weight: 600;
          margin-bottom: 12px;
        }

        .vendor-info {
          color: #606266;
          font-size: 14px;
        }
      }
    }

    .inventory-stats {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 16px;

      .stat-box {
        text-align: center;
        padding: 24px;
        border-radius: 8px;
        transition: all 0.3s ease;
        cursor: pointer;
        &:hover {
          transform: translateY(-2px);
        }

        .stat-content {
          .stat-value {
            font-size: 32px;
            font-weight: 600;
            line-height: 1.2;
            margin-bottom: 8px;
          }

          .stat-label {
            font-size: 14px;
            color: #909399;
            font-weight: 500;
          }
        }

        &.in-stock {
          background: linear-gradient(135deg, #f0f9eb 0%, #e1f3d8 100%);
          .stat-value {
            color: #67c23a;
            text-shadow: 0 1px 2px rgba(103, 194, 58, 0.1);
          }
        }

        &.out-stock {
          background: linear-gradient(135deg, #fff7f7 0%, #fde2e2 100%);
          .stat-value {
            color: #ff9900;
            text-shadow: 0 1px 2px rgba(255, 153, 0, 0.1);
          }
        }

        &.stock-info {
          background: linear-gradient(135deg, #ecf5ff 0%, #dbedff 100%);
          .stat-value {
            color: #4080ff;
            text-shadow: 0 1px 2px rgba(64, 128, 255, 0.1);
          }
        }
      }
    }
  }

  .filter-section {
    background: #fff;
    padding: 20px;
    border-radius: 4px 4px 0 0;
    border-bottom: 1px solid #eee;
  }

  .device-list {
    background: #fff;
    padding: 20px;
    border-radius: 0 0 4px 4px;

    .pagination-container {
      margin-top: 20px;
      text-align: right;
    }
  }
}
</style>
