<!-- 服务商设备统计 -->
<template>
  <div class="app-container main-page monitor-process-page contentSetting" v-loading="loading">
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
    <!-- 网点机构 -->
    <!-- 右侧 -->
    <div class="page-content">
      <!-- 标题 -->
      <title-line title="仓库统计信息" />
      <!-- 标题 -->
      <!-- 数据概览 -->
      <data-overview :dataOverviewList="dataOverviewList" />
      <!-- 数据概览 -->
      <!-- 时间选择 -->
      <time-picker @reset="reset" @search="search" :showPopover="false" :isSHowSwitch="true" />
      <!-- 时间选择 -->

      <!-- 仓库统计图表区域 -->
      <div class="chart-container">
        <!-- 各仓库设备数量统计 -->
        <div class="chart-panel">
          <div class="chart-title-bar">
            <span class="chart-title">各仓库设备数量统计</span>
            <!-- <el-select v-model="selectedWarehouseLeft" placeholder="全部库" size="small">
              <el-option v-for="item in warehouseOptions" :key="item.value" :label="item.label" :value="item.value">
              </el-option>
            </el-select> -->
          </div>
          <div class="chart-content">
            <warehouse-bar-chart :data="barChartData" :colors="chartColors" ref="barChart" />
          </div>
        </div>

        <!-- 设备类型分布 -->
        <div class="chart-panel">
          <div class="chart-title-bar">
            <span class="chart-title">设备类型分布</span>
            <div class="chart-selector">
              <el-select clearable v-model="selectedWarehouse" placeholder="全部库" size="small">
                <el-option
                  v-for="item in warehouseOptions"
                  :key="item.warehouseId"
                  :label="item.warehouseName"
                  :value="item.warehouseId"
                >
                </el-option>
              </el-select>
            </div>
          </div>
          <div class="chart-content">
            <device-type-pie-chart :data="pieChartData" ref="pieChart" />
          </div>
        </div>
      </div>
      <!-- 仓库统计图表区域结束 -->
      <!-- 仓库数据卡片 -->
      <warehouse-cards :cardData="cardData" @view-details="handleViewDetails" />
      <!-- 仓库数据卡片 -->
    </div>
    <!-- 右侧 -->
  </div>
</template>

<script>
import ProviderSelect from '@/components/providerSelect/index'
import { orderTypeList } from '@/utils/enum'
// import OrgTree from '@/components/orgTree/childTreeIndex.vue' // 站点
import TitleLine from '@/views/dataCockpit/components/titleLine.vue'
import TimePicker from '@/views/dataCockpit/components/TimePicker.vue'
import DataOverview from '@/views/dataCockpit/components/DataOverview.vue'
import DeviceTypePieChart from './components/DeviceTypePieChart.vue'
import WarehouseBarChart from './components/WarehouseBarChart.vue'
import NoData from '@/views/dataCockpit/components/NoData.vue'
import WarehouseCards from './components/WarehouseCards.vue'
import dataCockpit from '@/apis/dataCockpit'
// import ListWithTenant from '@/views/dataCockpit/components/listWithTenant.vue'
import CustomerTree from '@/components/orgTree/customerTree.vue'

import {
  getWarehouseOutInStatistics,
  getProductStatistics,
  getWarehouseStatistics,
  warehouseList,
  getProviderInventory,
  getTenantKeyInfo,
  getOrgInfoWithCode
} from '@/apis/assetManagement'
import { mapGetters } from 'vuex'
import { mockChartData } from './mock-data'
export default {
  name: 'vendorDeviceStatistics',
  components: {
    // OrgTree,
    TitleLine,
    TimePicker,
    DataOverview,
    DeviceTypePieChart,
    WarehouseBarChart,
    NoData,
    // ListWithTenant,
    WarehouseCards,
    ProviderSelect,
    CustomerTree
  },
  props: {},
  data() {
    return {
      orderTypeList,
      orderType: '', // 工单类型
      dataOverviewList: [],
      barChartData: [],
      pieChartData: [],
      selectedWarehouse: '',
      selectedWarehouseLeft: '',
      warehouseOptions: [], // 改为空数组，不再使用mock数据
      chartColors: [
        { offset: 0, color: '#377DF5' },
        { offset: 1, color: '#207DF5' }
      ],
      queryParams: {
        statisticsDimension: 'PROVIDER',
        tenantId: ''
      }, // 查询参数
      loading: false,
      charts: null,
      serviceProviderList: [],
      cardData: []
    }
  },
  computed: {
    ...mapGetters(['hiddenSidebar']),
    ...mapGetters(['orgCode']),

    chartRefs() {
      return {
        pieChart: this.$refs.pieChart,
        barChart: this.$refs.barChart
      }
    }
  },
  watch: {
    queryParams: {
      deep: true,
      // immediate: true,
      handler(newVal) {
        // this.getWarehouseList() // 获取仓库列表
        // this.fetchProviderInventory() // 获取服务商库存
        // this.search() // 搜索
      }
    },
    selectedWarehouse(newVal) {
      this.fetchPieChartData(newVal)
    }
    // selectedWarehouseLeft(newVal) {
    //   this.fetchBarChartData(newVal)
    // }
  },
  async created() {
    // 金鼎
    if (this.hiddenSidebar) {
      await this.getTenantKeyInfo() // 金鼎获取租户key信息
    }
    this.getWarehouseList() // 获取仓库列表
    // this.fetchProviderInventory() // 获取服务商库存
    // this.search() // 搜索
    // !this.hiddenSidebar && this.getOrgAllChildrenTree() // DRSP获取机构树
  },
  mounted() {},
  methods: {
    // 金鼎获取机构信息
    async getOrgInfoWithCode() {
      const { orgId } = await getOrgInfoWithCode({ orgCode: this.orgCode })
      if (!orgId) return this.$message.error('当前租户未关联')
      const result = await dataCockpit.employeeOrgTreeAPI({
        parentOrgId: orgId
      })
      this.orgStations = result ? [result] : []
      this.hiddenSidebar && this.$set(this.queryParams, 'customerOrgId', orgId) // 金鼎默认选择中
      this.search()
    },
    async selectCustomer(e) {
      console.log('selectCustomer', e)
      // this.queryParams.customerOrgId = e.id
      this.$set(this.queryParams, 'customerOrgId', e.id)
      // this.getWarehouseList() // 获取仓库列表

      this.search() // 搜索
    },
    // 获取租户key信息
    async getTenantKeyInfo() {
      const res = await getTenantKeyInfo({ key: 'default_relation_tenant_id' })
      this.queryParams.tenantId = res
      this.getOrgInfoWithCode()
    },
    // 获取机构树
    // async getOrgAllChildrenTree() {
    //   try {
    //     const result = await dataCockpit.listWithTenantAPI()

    //     this.serviceProviderList = result || []
    //     // 全部服务商
    //     if (this.serviceProviderList.length > 0) {
    //       // 默认选择第一个
    //       this.$set(this.queryParams, 'tenantId', this.serviceProviderList.at(0).id)
    //       this.search()
    //     }
    //   } catch (error) {
    //     error.errMsg && this.$message.error(error.errMsg)
    //   }
    // },
    // 机构函数
    // async selectOrg(e) {
    //   this.$set(this.queryParams, 'tenantId', e.providerTenantId === '' ? [] : [e.providerTenantId])
    // },

    search(chooseParams = {}) {
      // 如果有新的时间参数则更新，否则保持原有的时间参数
      if (chooseParams.planTime) {
        const { planTime, includeChildAll } = chooseParams
        this.queryParams = {
          ...this.queryParams,
          includeChildAll,
          beginTime: planTime[0],
          endTime: planTime[1]
        }
      }

      // 重置仓库选择
      // this.selectedWarehouse = ''
      // this.selectedWarehouseLeft = ''
      if (this.queryParams.tenantId || this.queryParams.customerOrgId) {
        this.fetchProviderInventory() // 获取服务商库存
        Promise.all([this.getWarehouseOutInStatistics(), this.fetchChartData()])
      }
      // 重新获取数据
    },

    // 获取所有图表数据
    async fetchChartData() {
      this.loading = true
      try {
        await Promise.all([this.fetchPieChartData(), this.fetchBarChartData()])
      } catch (error) {
        console.error('获取图表数据失败', error)
        error.errMsg && this.$message.error(error.errMsg)
      } finally {
        this.loading = false
      }
    },

    // 根据仓库筛选获取饼图数据
    async fetchPieChartData(warehouseId) {
      try {
        const params = {
          ...this.queryParams,
          warehouseId: warehouseId || ''
        }
        const res = await getProductStatistics(params)
        if (res && Array.isArray(res.statisticsDetailList)) {
          this.pieChartData = res.statisticsDetailList.map((item) => ({
            name: item.productName,
            value: item.num,
            percentage: item.percentage
          }))
          // this.pieChartData = mockChartData.getRandomPieData()
          // console.log(this.pieChartData)
        } else {
          this.pieChartData = []
        }
      } catch (error) {
        error.errMsg && this.$message.error(error.errMsg)
        this.pieChartData = []
      }
    },

    // 根据仓库筛选获取柱状图数据
    async fetchBarChartData(warehouseId) {
      try {
        const params = {
          ...this.queryParams,
          warehouseId: warehouseId || ''
        }
        const res = await getWarehouseStatistics(params)
        if (res && Array.isArray(res.statisticsDetailList)) {
          this.barChartData = res.statisticsDetailList.map((item) => ({
            name: item.warehouseName,
            value: item.num,
            percentage: item.percentage
            // warehouseId: item.warehouseId
          }))
          // this.barChartData = mockChartData.getRandomBarData()
          // console.log(this.barChartData)
        } else {
          this.barChartData = []
        }
      } catch (error) {
        error.errMsg && this.$message.error(error.errMsg)
        this.barChartData = []
      }
    },

    // 优化图表大小调整
    changeCollapse() {
      console.log('changeCollapse')
      this.$nextTick(() => {
        setTimeout(() => {
          Object.values(this.chartRefs).forEach((chart) => {
            if (chart && chart.chart) {
              chart.chart.resize()
            }
            if (chart && typeof chart.handleResize === 'function') {
              chart.handleResize()
            }
          })
        }, 300)
      })
    },

    reset() {
      // this.$set(this.queryParams, 'tenantId', '')
      this.selectedWarehouse = ''
      // this.selectedWarehouseLeft = ''
      // this.$refs.orgTree.getOrgAllChildrenTree()
      // this.fetchChartData()
    },

    handleViewDetails(item) {
      // 处理查看详细记录的逻辑
      this.$perHistory.push({
        key: this.$pathKeys.DeviceRecordDetail,
        query: {
          warehouseName: item.warehouseName,
          warehouseId: item.warehouseId,
          tenantName: item.tenantName,
          outNum: item.outNum,
          inNum: item.inNum,
          inventoryNum: item.inventoryNum,
          warehouseType: item.warehouseType,
          customerOrgId: this.queryParams.customerOrgId,
          includeChildAll: this.queryParams.includeChildAll
        }
      })
    },
    // 获取仓库出入库统计
    async getWarehouseOutInStatistics() {
      const res = await getWarehouseOutInStatistics({
        ...this.queryParams
      })
      this.cardData = res || []
    },
    // 获取仓库列表
    async getWarehouseList() {
      try {
        const res = await warehouseList({
          tenantId: this.queryParams.tenantId
        })
        if (res && Array.isArray(res)) {
          this.warehouseOptions = res || []
        } else {
          this.warehouseOptions = []
        }
      } catch (error) {
        error.errMsg && this.$message.error(error.errMsg)
        this.warehouseOptions = []
      }
    },
    async fetchProviderInventory() {
      try {
        const data = await getProviderInventory({
          tenantId: this.queryParams.tenantId,
          customerOrgId: this.queryParams.customerOrgId,
          includeChildAll: this.queryParams.includeChildAll
        })

        // 根据返回的数据结构更新 dataOverviewList
        this.dataOverviewList = [
          {
            num: data.totalNum || 0,
            name: '总库存'
          },
          {
            num: data.newNum || 0,
            name: '新设备库'
          },
          {
            num: data.oldNum || 0,
            name: '旧设备库'
          },
          {
            num: data.repairNum || 0,
            name: '维修库'
          },
          {
            num: data.scrapNum || 0,
            name: '报废库'
          },
          {
            num: data.inventoryNum || 0,
            name: '现场安装设备'
          }
          // {
          //   num: data.stashNum || 0,
          //   name: '暂存库'
          // }
        ]
        console.log('dataOverviewList', this.dataOverviewList)
      } catch (error) {
        console.log(error)
        error.errMsg && this.$message.error(error.errMsg)
      }
    }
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

    .title-line {
      padding: 10px 20px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      border-bottom: 1px solid #ddd;

      .title {
        font-size: 17px;
        font-weight: bold;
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
      height: 70px;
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

      .chart-selector {
        display: flex;
        align-items: center;
        gap: 16px;

        :deep(.el-select) {
          .el-input {
            width: 140px;
          }

          .el-input__inner {
            border-radius: 8px;
            border-color: #e4e7ed;
            height: 36px;
            line-height: 36px;
            background: #f9fafc;
            transition: all 0.3s ease;

            &:hover {
              border-color: #317dff;
              background: #ffffff;
            }

            &:focus {
              border-color: #317dff;
              background: #ffffff;
              box-shadow: 0 0 0 2px rgba(49, 125, 255, 0.1);
            }
          }
        }
      }
    }

    .chart-content {
      height: calc(100% - 77px);
      padding: 20px 24px 24px;
      position: relative;
      background: linear-gradient(135deg, #ffffff 0%, #fefefe 100%);

      &:before {
        content: '';
        position: absolute;
        top: 0;
        left: 0;
        right: 0;
        height: 60px;
        background: linear-gradient(to bottom, #ffffff, rgba(255, 255, 255, 0));
        pointer-events: none;
      }

      &:after {
        content: '';
        position: absolute;
        bottom: 0;
        left: 0;
        right: 0;
        height: 60px;
        background: linear-gradient(to top, #ffffff, rgba(255, 255, 255, 0));
        pointer-events: none;
      }
    }
  }
}

:deep(.el-select-dropdown) {
  border-radius: 8px;
  border: none;
  box-shadow: 0 8px 24px rgba(0, 21, 41, 0.05);
  padding: 4px;
  background: #ffffff;

  .el-select-dropdown__item {
    padding: 8px 16px;
    border-radius: 4px;
    margin: 2px 0;
    transition: all 0.2s ease;

    &.selected {
      color: #317dff;
      font-weight: 600;
      background: rgba(49, 125, 255, 0.08);
    }

    &:hover {
      background: rgba(49, 125, 255, 0.05);
      transform: translateX(4px);
    }
  }
}
</style>
