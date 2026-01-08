<!-- 维修台账统计 -->
<template>
  <div class="app-container main-page monitor-process-page contentSetting assetAnalysis" v-loading="loading">
    <!-- 网点机构 -->
    <CustomerTree
      v-if="!hiddenSidebar"
      class="treeBox"
      ref="customerTree"
      :showTag="true"
      @selectCustomer="selectCustomer"
      @onCollapse="changeCollapse"
      placeholder="网点名称"
    />
    <!-- 右侧内容 -->
    <div class="page-content">
      <!-- 标题 -->
      <title-line title="维修台账统计" />

      <!-- 时间选择 -->
      <!-- 时间选择 -->
      <time-picker @reset="handleReset" @search="handleSearch" :showPopover="false" :isSHowSwitch="true">
        <!-- 金鼎机构树 -->
        <el-cascader
          v-if="hiddenSidebar"
          size="mini"
          class="mr8"
          ref="cascader"
          v-model="queryParams.customerId"
          @change="handleSearch"
          :options="orgStations"
          :props="{ checkStrictly: true, label: 'orgName', value: 'orgId', emitPath: false }"
          :style="{ width: '220px' }"
          placeholder="请选择机构"
          :show-all-levels="false"
        />
        <!-- 设备型号 -->
        <el-input
          class="mr8"
          clearable
          :style="{ width: '220px' }"
          size="mini"
          v-model="specification"
          placeholder="设备型号"
        />
        <!-- 设备类型 -->
        <el-select class="mr8" clearable size="mini" v-model="deviceType" placeholder="设备类型">
          <el-option
            v-for="item in deviceTypes"
            :key="item.productId"
            :label="item.productName"
            :value="item.productId"
          />
        </el-select>
        <el-select clearable class="mr8" size="mini" v-model="status" placeholder="工单状态">
          <el-option v-for="item in RepairOrderStatusList" :key="item.key" :label="item.label" :value="item.key" />
        </el-select>
      </time-picker>
      <!-- 时间选择 -->

      <!-- 数据概览卡片 -->
      <data-overview :dataOverviewList="dataOverviewList" />

      <!-- 图表区域 -->
      <div class="chart-container">
        <!-- 设备类型分布饼图 -->
        <div class="chart-panel">
          <div class="chart-title-bar">
            <span class="chart-title">设备类型分布比</span>
          </div>
          <div class="chart-content">
            <div ref="pieChart" class="chart"></div>
            <div class="no-data-overlay" v-show="!isShowPieChart">
              <no-data />
            </div>
          </div>
        </div>

        <!-- 设备维修数据统计柱状图 -->
        <div class="chart-panel">
          <div class="chart-title-bar">
            <span class="chart-title">设备维修数据统计</span>
          </div>
          <div class="chart-content">
            <div ref="barChart" class="chart"></div>
            <div class="no-data-overlay" v-show="!isShowBarChart">
              <no-data />
            </div>
          </div>
        </div>
      </div>

      <!-- 维修工单列表 -->
      <div class="repair-list">
        <el-table :data="repairList" border style="width: 100%">
          <el-table-column prop="fixedAssetNum" label="固定资产编号" min-width="250" />
          <el-table-column prop="productName" label="设备类型" min-width="120" />
          <el-table-column prop="deviceName" label="设备名称" min-width="150" />
          <el-table-column prop="customerName" label="所属机构" min-width="120" />
          <el-table-column prop="operationType" label="操作类型" min-width="120">
            <template slot-scope="scope">
              {{ operationType[scope.row.operationType] }}
            </template>
          </el-table-column>
          <el-table-column prop="orderNo" label="工单编号" min-width="220" />
          <el-table-column prop="modifyTime" label="维修时间" min-width="220">
            <template slot-scope="scope">
              {{ scope.row.modifyTime ? new Date(Number(scope.row.modifyTime)).toLocaleString() : '-' }}
            </template>
          </el-table-column>
          <el-table-column prop="status" label="状态" min-width="120">
            <template slot-scope="scope">
              <order-tag :order-status="orderStatusConfig(scope.row.status)" size="small" />
            </template>
          </el-table-column>
          <el-table-column label="操作" width="100" fixed="right">
            <template slot-scope="scope">
              <el-button type="text" @click="viewDetails(scope.row)">查看详情</el-button>
            </template>
          </el-table-column>
        </el-table>
        <!-- 添加分页组件 -->
        <div class="pagination-container">
          <el-pagination
            @size-change="handleSizeChange"
            @current-change="handleCurrentChange"
            :current-page="currentPage"
            :page-sizes="[10, 20, 50, 100]"
            :page-size="pageSize"
            layout="total, sizes, prev, pager, next, jumper"
            :total="total"
          >
          </el-pagination>
        </div>
      </div>
    </div>
    <!-- 维修单电子工单弹窗 -->
    <repair-order-preview-detail
      :customerQueryFlag="customerQueryFlag"
      v-if="wxPreviewVisible"
      :orderNo="orderNo"
      :visible.sync="wxPreviewVisible"
    />
  </div>
</template>

<script>
import RepairOrderPreviewDetail from '@/views/OrderPreviewDetail/repairOrderPreviewDetail.vue' // 电子单预览详情
// import ListWithTenant from '@/views/dataCockpit/components/listWithTenant.vue'
import TitleLine from '@/views/dataCockpit/components/titleLine.vue'
import DataOverview from '@/views/dataCockpit/components/DataOverview.vue'
import * as echarts from 'echarts'
import TimePicker from '@/views/dataCockpit/components/TimePicker.vue'
import ProviderSelect from '@/components/providerSelect/index'
// import ApiProvider from '@/apis/provider'
import CustomerTree from '@/components/orgTree/customerTree.vue'

import {
  getRepairAssetStat,
  getRepairAssetDevicePage,
  departmentList,
  getOrgInfoWithCode,
  getTenantKeyInfo
} from '@/apis/assetManagement'
import NoData from '@/views/dataCockpit/components/NoData.vue'
import dataCockpit from '@/apis/dataCockpit'
import OrderTag from '@/views/order/components/orderTag.vue'
import { mapGetters } from 'vuex'
import { OrderStatus, RepairOrderStatusList } from '@/config/enums'
import { getPieChartOptions, getBarChartOptions } from '@/utils/chartOptions'

export default {
  name: 'repairLedgerStatistics',
  components: {
    // ListWithTenant,
    TitleLine,
    DataOverview,
    TimePicker,
    ProviderSelect,
    OrderTag,
    NoData,
    RepairOrderPreviewDetail,
    CustomerTree
  },
  data() {
    return {
      loading: false,
      wxPreviewVisible: false,
      orderNo: '',
      customerQueryFlag: true,
      deviceType: '',
      status: '',
      pieChart: null,
      barChart: null,
      repairList: [],
      queryParams: {
        customerId: ''
      },
      dataOverviewList: [],
      statisticsData: null,
      isShowPieChart: false,
      isShowBarChart: false,
      deviceTypes: [],
      orgStations: [],
      // 添加分页相关数据
      total: 0,
      pageSize: 10,
      currentPage: 1,
      // CustomerOrderStatus,
      RepairOrderStatusList,
      OrderStatus,
      // CustomerOrderStatusList,
      specification: '', // 设备型号
      // 维修:REPAIR-更换:REPLACE-排查:INSPECT")
      operationType: {
        REPAIR: '维修',
        REPLACE: '更换',
        INSPECT: '排查'
      }
    }
  },
  computed: {
    ...mapGetters(['orgCode']),
    ...mapGetters(['orgNumId']),
    ...mapGetters(['hiddenSidebar']),
    ...mapGetters(['tenantId'])
    // 客户商订单状态
  },
  watch: {
    queryParams: {
      handler(newVal) {
        console.log('queryParams', newVal)
        // this.getDepartmentList()

        // this.handleSearch()
      },
      deep: true,
      immediate: true
    }
  },
  async created() {
    // DRSP查询设置
    if (!this.hiddenSidebar) {
      // this.$set(this.queryParams, 'customerId', this.orgNumId)
      this.$set(this.queryParams, 'tenantId', this.tenantId)
    }
    if (this.hiddenSidebar) {
      await this.getTenantKeyInfo() // 金鼎查询设置
    }
  },
  mounted() {
    this.$nextTick(() => {
      setTimeout(() => {
        this.initCharts()
        this.hiddenSidebar && this.getOrgInfoWithCode()
      }, 100)
    })
  },
  methods: {
    async selectCustomer(e) {
      console.log('selectCustomer', e)
      this.$set(this.queryParams, 'customerId', e.id)
      this.getDepartmentList()
      // this.getWarehouseList() // 获取仓库列表
      // this.fetchProviderInventory() // 获取服务商库存
      this.handleSearch() // 搜索
    },
    customerOrderStatusConfig(status) {
      if (!status) return {}
      return this.CustomerOrderStatus[status]
    },
    orderStatusConfig(status) {
      if (!status) return {}
      return OrderStatus[status]
    },
    // 获取租户key信息
    async getTenantKeyInfo() {
      const res = await getTenantKeyInfo({ key: 'default_relation_tenant_id' })
      this.queryParams.tenantId = res
    },
    // 获取产品下拉列表
    async getDepartmentList() {
      try {
        const res = await departmentList({
          customerQueryFlag: true,
          tenantId: this.queryParams.tenantId,
          customerId: this.queryParams.customerId
        })
        this.deviceTypes = res || []
      } catch (error) {
        error.errMsg && this.$message.error(error.errMsg)
      }
    },
    // 金鼎获取机构信息
    async getOrgInfoWithCode() {
      const { orgId } = await getOrgInfoWithCode({ orgCode: this.orgCode })
      if (!orgId) return this.$message.error('当前租户未关联')
      const result = await dataCockpit.employeeOrgTreeAPI({
        parentOrgId: orgId
      })
      this.orgStations = result ? [result] : []
      this.hiddenSidebar && this.$set(this.queryParams, 'customerId', orgId) // 金鼎默认选择中
      this.handleSearch()
    },

    initCharts() {
      // 初始化时的默认数据
      const defaultData = [
        { name: '监控设备', value: 0, percentage: '0' },
        { name: '门禁设备', value: 0, percentage: '0' },
        { name: '消防设备', value: 0, percentage: '0' },
        { name: '新增设备', value: 0, percentage: '0' },
        { name: 'UPS设备', value: 0, percentage: '0' }
      ]

      const defaultBarData = [
        { productName: '监控设备', orderNum: 0, distinctNum: 0 },
        { productName: '门禁设备', orderNum: 0, distinctNum: 0 },
        { productName: '消防设备', orderNum: 0, distinctNum: 0 },
        { productName: '新增设备', orderNum: 0, distinctNum: 0 },
        { productName: 'UPS设备', orderNum: 0, distinctNum: 0 }
      ]

      this.initChart('pieChart', getPieChartOptions(defaultData))
      this.initChart('barChart', getBarChartOptions(defaultBarData))
      window.addEventListener('resize', this.handleResize)
    },

    // 统一的图表初始化方法
    initChart(refName, options) {
      if (this.$refs[refName]) {
        this[refName] = echarts.init(this.$refs[refName])
        this[refName].setOption(options)
        this[refName].resize()
      }
    },

    handleSearch(chooseParams = {}) {
      // 如果有新的时间参数则更新，否则保持原有的时间参数
      if (chooseParams.planTime) {
        const { planTime, includeChildAll } = chooseParams
        this.queryParams = {
          ...this.queryParams,
          beginTime: planTime[0],
          endTime: planTime[1],
          includeChildAll
        }
      }
      if (!this.queryParams.customerId) return
      this.fetchStatisticsData()
      this.getRepairAssetDevicePage()
    },

    handleReset() {
      this.deviceType = ''
      this.status = ''
      this.specification = ''
      // this.handleSearch()
    },

    async getRepairAssetDevicePage() {
      try {
        this.loading = true
        const params = {
          ...this.queryParams, // 查询参数
          pageSize: this.pageSize, // 每页条数
          pageNo: this.currentPage, // 当前页码
          specification: this.specification, // 设备型号
          deviceType: this.deviceType, // 设备类型
          status: this.status // 工单状态
        }
        const res = await getRepairAssetDevicePage(params)
        this.repairList = res.result || []
        this.total = res.total || 0
      } catch (error) {
        error.errMsg && this.$message.error(error.errMsg)
      } finally {
        this.loading = false
      }
    },
    selectOrg(org) {
      this.$set(this.queryParams, 'tenantId', org.providerTenantId === '' ? [] : [org.providerTenantId])
    },
    changeCollapse() {
      this.$nextTick(() => {
        setTimeout(() => {
          if (this.pieChart) this.pieChart.resize()
          if (this.barChart) this.barChart.resize()
        }, 300)
      })
    },
    viewDetails(row) {
      this.orderNo = row.orderNo
      this.wxPreviewVisible = true
      // this.$router.push({
      //   path: '/repairOrder/operationRepairOrder',
      //   query: {
      //     workOrderNo: row.workOrderNo
      //   }
      // })
    },
    // 添加分页方法
    handleSizeChange(val) {
      this.pageSize = val
      this.getRepairAssetDevicePage()
    },
    handleCurrentChange(val) {
      this.currentPage = val
      this.getRepairAssetDevicePage()
    },
    // 处理窗口大小改变
    handleResize() {
      this.$nextTick(() => {
        if (this.pieChart) {
          this.pieChart.resize()
        }
        if (this.barChart) {
          this.barChart.resize()
        }
      })
    },
    // 获取统计数据
    async fetchStatisticsData() {
      try {
        this.loading = true
        const res = await getRepairAssetStat(this.queryParams)
        this.statisticsData = res
        this.updateDataOverview()
        this.updateCharts()
      } catch (error) {
        error.errMsg && this.$message.error(error.errMsg)
      } finally {
        this.loading = false
      }
    },

    // 更新数据概览
    updateDataOverview() {
      if (!this.statisticsData) return

      const { result } = this.statisticsData
      const total = result.reduce((acc, item) => acc + item.distinctNum, 0)
      // 从接口数据动态生成数据概览列表
      this.dataOverviewList = [
        ...result.map((item) => ({
          name: item.productName,
          num: item.distinctNum || 0,
          unit: '台'
        })),
        { name: '总数量', num: total || 0, unit: '台' }
      ]
    },

    // 更新图表数据
    updateCharts() {
      if (!this.statisticsData) return

      const { result } = this.statisticsData

      // 判断是否显示图表
      this.isShowPieChart = result && result.length > 0
      this.isShowBarChart = result && result.length > 0

      // 即使没有数据也要调用resize以确保图表尺寸正确
      this.$nextTick(() => {
        this.pieChart && this.pieChart.resize()
        this.barChart && this.barChart.resize()
      })

      if (!this.isShowPieChart || !this.isShowBarChart) return

      // 更新饼图数据
      const pieData = result.map((item) => ({
        name: item.productName,
        value: item.distinctNum || 0,
        percentage: item.percentage || 0
      }))

      // 更新饼图配置
      this.pieChart.setOption(getPieChartOptions(pieData), true)

      // 更新柱状图配置
      this.barChart.setOption(getBarChartOptions(result), true)
    }
  },
  beforeDestroy() {
    window.removeEventListener('resize', this.handleResize)
    if (this.pieChart) this.pieChart.dispose()
    if (this.barChart) this.barChart.dispose()
  }
}
</script>

<style scoped lang="scss">
.monitor-process-page {
  padding: 0;
  overflow: hidden;
  display: flex;
  background: #fafbfc;

  .page-content {
    position: relative;
    flex: 1;
    padding: 24px;
    box-sizing: border-box;
    height: calc(100vh - 58px);
    overflow-y: auto;
  }
}

.filter-container {
  margin: 20px 0;

  .el-form-item {
    margin-bottom: 0;
    margin-right: 10px;
  }

  .el-date-editor--monthrange {
    width: 320px;
  }

  .el-select {
    width: 220px;
  }
}

.data-overview {
  margin: 20px 0;
  .data-card {
    background: #fff;
    padding: 20px;
    border-radius: 8px;
    display: flex;
    align-items: center;
    box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
    height: 90px;

    .card-content {
      width: 100%;

      .card-title {
        font-size: 14px;
        color: #606266;
        margin-bottom: 8px;
      }
      .card-number {
        font-size: 24px;
        font-weight: bold;
        color: #303133;
      }
    }
  }
}

.chart-container {
  display: flex;
  justify-content: space-between;
  margin-top: 24px;
  gap: 32px;
  padding: 0 4px;

  .chart-panel {
    flex: 1;
    min-width: 0;
    height: 420px;
    background: #ffffff;
    border-radius: 16px;
    transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
    position: relative;
    overflow: hidden;
    box-shadow: 0 1px 8px rgba(0, 0, 0, 0.03);

    &:hover {
      transform: translateY(-4px);
      box-shadow: 0 12px 32px rgba(0, 21, 41, 0.05);
      background: #ffffff;

      .chart-title-bar {
        &:before {
          width: 6px;
          height: 24px;
        }
      }
    }

    .chart-title-bar {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 20px 24px;
      position: relative;
      border-bottom: 1px solid #f5f7fa;
      background: linear-gradient(to right, #ffffff 70%, rgba(255, 255, 255, 0.98));
      z-index: 1;

      &:before {
        content: '';
        position: absolute;
        left: 0;
        top: 50%;
        transform: translateY(-50%);
        width: 4px;
        height: 20px;
        background: linear-gradient(to bottom, #317dff, #2d6fe3);
        border-radius: 0 4px 4px 0;
        transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
      }

      .chart-title {
        font-weight: 600;
        font-size: 16px;
        color: #1f2329;
        padding-left: 16px;
        position: relative;

        &:after {
          content: '';
          position: absolute;
          bottom: -4px;
          left: 16px;
          width: 0;
          height: 2px;
          background: linear-gradient(to right, #317dff, transparent);
          transition: width 0.3s ease;
        }
      }
    }

    .chart-content {
      height: calc(100% - 77px);
      padding: 20px;
      position: relative;
      background: linear-gradient(135deg, #ffffff 0%, #fefefe 100%);

      .chart {
        width: 100%;
        height: 100%;
        min-height: 300px;
        min-width: 300px;
        transition: opacity 0.3s ease;
      }

      .no-data-overlay {
        position: absolute;
        top: 0;
        left: 0;
        right: 0;
        bottom: 0;
        background: rgba(255, 255, 255, 0.9);
        display: flex;
        align-items: center;
        justify-content: center;
        z-index: 1;
      }
    }
  }
}

.repair-list {
  margin-top: 20px;
  background: #fff;
  padding: 20px;
  border-radius: 8px;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);

  .pagination-container {
    margin-top: 20px;
    text-align: right;
  }
}
</style>
