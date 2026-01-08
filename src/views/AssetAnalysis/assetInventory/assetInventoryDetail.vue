<template>
  <div class="asset-inventory-detail">
    <!-- 自定义导航栏 -->
    <div class="custom-nav-header">
      <div class="left-section">
        <div class="back-button" @click="goBack">
          <i class="el-icon-arrow-left"></i>
          <span>返回</span>
        </div>
        <div class="divider"></div>
        <!-- 网点名称盘点结果标题和日期 -->
        <div class="title-container">
          <i class="el-icon-s-data title-icon"></i>
          <div class="title-right">
            <span class="title-text">{{customerOrgName}}盘点结果</span>
            <div class="title-date">{{inventoryName || '--'}}</div>
          </div>
        </div>
      </div>
      <div class="right-section">
        <el-button type="primary" @click="onExport">导出</el-button>
      </div>
    </div>
    <div class="info-content-wrap">
      <!-- 数据概览卡片 -->
      <data-overview class="data-overview" :dataOverviewList="dataOverviewList" />

      <!-- 饼图区域 -->
      <div class="chart-container" v-loading="chartLoading">
        <p class="title">资产分布</p>
        <div class="chart-panel">
          <!-- <p class="title">主机(台)</p> -->
          <div class="chart-content">
            <div ref="pieChart" class="chart"></div>
            <div class="no-data-overlay" v-show="!isShowPieChart">
              <no-data />
            </div>
          </div>
        </div>
      </div>

      <!-- 详细结果 -->
      <div class="result-section">
        <p class="title">详细结果</p>
        <!-- 表格筛选器 -->
        <div class="fliter fc">
          <div
            class="fliter-item fcc"
            :class="{ 'fliter-item-active': listQuery.status === item.status }"
            v-for="(item, index) in statusList"
            :key="index"
            @click="changeStatus(item)"
          >
            <svg-icon class="fliter-item-icon" :icon-class="item.icon" />
            <p class="fliter-item-title">{{ `${item.statusDesc}(${item.num})` }}</p>
          </div>
        </div>

        <!-- 表格内容 -->
        <div class="content-wrap">
          <elf-table
            :column-rules="tableRules"
            :data="assetList"
            bold-head
            border
            align="left"
            :loading="tableLoading"
          >
            <!-- 状态 -->
            <template slot="status" slot-scope="{ row }">
              <span v-if="row.status == 'NORMAL'" class="status-normal">
                <i class="el-icon-check"></i> 正常
              </span>
              <span v-else-if="row.status == 'FILLED'" class="status-surplus">
                <i class="el-icon-plus"></i> 盘盈
              </span>
              <span v-else-if="row.status == 'LOSS'" class="status-loss">
                <i class="el-icon-minus"></i> 盘亏
              </span>
            </template>
            
            <!-- 盘点时间 -->
            <!-- <template slot="scanTime" slot-scope="{ row }">
              {{ row.scanTime ? $formatDate(row.scanTime, 'yyyy-MM-dd HH:mm:ss') : '-' }}
            </template> -->
            
            <!-- 操作 -->
            <template slot="operation" slot-scope="{ row }">
              <el-button :disabled="row.status == 'FILLED'" type="text" @click="viewDetail(row)">查看</el-button>
            </template>
          </elf-table>
          <!-- <pagination
            :total="listQuery.total"
            :pageNo.sync="listQuery.pageNo"
            :pageSize.sync="listQuery.pageSize"
            @pageChange="queryList"
          /> -->
        </div>
      </div>  
    </div>
  </div>
</template>

<script>
import * as echarts from 'echarts'
import TitleLine from '@/views/dataCockpit/components/titleLine.vue'
import DataOverview from '@/views/dataCockpit/components/DataOverview.vue'
import NoData from '@/views/dataCockpit/components/NoData.vue'
import PageTitle from '@/components/pageTitle'
import { FormSelect, FormInput } from '@/components/form'
import ElfTable from '@/components/elfTable'
import Pagination from '@/components/pagination/index'
import downLoadFile from '@/utils/downLoadFile'
import {
  getInventoryDetail,
  getInventoryProductStatistics,
  getInventoryDeviceList
} from '@/apis/assetManagement'
import { mapGetters } from 'vuex'
import Utils from '@/utils'

export default {
  name: 'AssetInventoryDetail',
  components: {
    TitleLine,
    DataOverview,
    NoData,
    PageTitle,
    FormSelect,
    FormInput,
    ElfTable,
    Pagination
  },
  data() {
    return {
      tableLoading: false,
      chartLoading: false,
      pieChart: null,
      isShowPieChart: true,
      // 数据概览列表
      dataOverviewList: [
        { name: '总资产数', num: 0, unit: '' },
        { name: '正常资产', num: 0, unit: '' },
        { name: '盘盈资产', num: 0, unit: '' },
        { name: '盘亏资产', num: 0, unit: '' }
      ],
      // 查询参数
      listQuery: {
        pageNo: 1,
        pageSize: 10,
        total: 33,
        status: ''
      },
      // 状态筛选列表
      statusList: [
        { num: 0, status: '', statusDesc: '全部', icon: 'inspectionTask-all' },
        { num: 0, status: 'NORMAL', statusDesc: '正常', icon: 'inspectionTask-over' },
        { num: 0, status: 'FILLED', statusDesc: '盘盈', icon: 'inspectionTask-finish' },
        { num: 0, status: 'LOSS', statusDesc: '盘亏', icon: 'inspectionTask-notFinish' }
      ],
      // 表格配置
      tableRules: [
        { label: '资产名称', prop: 'deviceName', width: 150 },
        { label: '资产ID', prop: 'fixedAssetNum', width: 120 },
        { label: '位置', prop: 'installationLocation', width: 180 },
        { label: '状态', prop: 'status', slot: true, width: 100 },
        { label: '扫描时间', prop: 'scanTime', width: 180, render: (val) => Utils.timeFormat(val, 'YYYY-MM-DD HH:mm')},
        { label: '设备详情', prop: 'operation', slot: true, fixed: 'right', width: 100 }
      ],
      // 资产列表
      assetList: [],
      inventoryDetail: {}, // 盘点详情
      pieChartData: [] // 饼图数据
    }
  },
  computed: {
    ...mapGetters(['orgCode', 'orgNumId', 'hiddenSidebar', 'tenantId', 'fromJzyd']),
    // 机构名称
    customerOrgName() {
      return this.$route.query.customerOrgName || ''
    },
    // 盘点名称
    inventoryName() {
      return this.$route.query.inventoryName || ''
    },
    // 盘点id
    inventoryId() {
      return this.$route.query.inventoryId || ''
    },
    lastPageUrl() {
      return this.$route.query.back || '/assetInventory'
    },
    // 客户所属机构ID
    customerOrgId() {
      return this.$route.query.customerOrgId || ''
    },
    // 金鼎对应的服务商id(金鼎用)
    customerTenantId() {
      return this.$route.query.customerTenantId || ''
    }
  },
  mounted() {
    // console.log('this.$router', this.$route.query)
    this.getInventoryDetail() // 获取盘点详情
    this.getInventoryProductStatistics() // 获取盘点产品统计
    this.queryList() // 获取资产列表
    window.addEventListener('resize', this.handleResize)
  },
  methods: {
    // 获取盘点产品统计
    async getInventoryProductStatistics() {
      try {
        this.chartLoading = true
        const res = await getInventoryProductStatistics({
          inventoryId: this.inventoryId
        })
        this.pieChartData = res && res.statisticsDetailList || []
        // console.log('getInventoryProductStatistics', res)
        this.$nextTick(() => {
          if (this.pieChartData.length > 0) {
            this.isShowPieChart = true
            this.initPieChart()
          } else {
            this.isShowPieChart = false
          }
          this.chartLoading = false
        })
      } catch (error) {
        this.isShowPieChart = false
        this.chartLoading = false
        error.errMsg && this.$message.error(error.errMsg)
      }
    },
    // 获取盘点详情
    async getInventoryDetail() {
      try {
        const res = await getInventoryDetail({
          inventoryId: this.inventoryId
        })
        this.inventoryDetail = res || {}
        let totalCount = this.inventoryDetail.totalCount || 0
        let normalCount = this.inventoryDetail.normalCount || 0
        let filledCount = this.inventoryDetail.filledCount || 0
        let lossCount = this.inventoryDetail.lossCount || 0
        this.dataOverviewList = [
          { name: '总资产数', num: totalCount, unit: '' },
          { name: '正常资产', num: normalCount, unit: '' },
          { name: '盘盈资产', num: filledCount, unit: '' },
          { name: '盘亏资产', num: lossCount, unit: '' }
        ]
        this.statusList = [
          { num: totalCount, status: '', statusDesc: '全部', icon: 'inspectionTask-all' },
          { num: normalCount, status: 'NORMAL', statusDesc: '正常', icon: 'inspectionTask-over' },
          { num: filledCount, status: 'FILLED', statusDesc: '盘盈', icon: 'inspectionTask-finish' },
          { num: lossCount, status: 'LOSS', statusDesc: '盘亏', icon: 'inspectionTask-notFinish' }
        ]
      } catch (error) {
        error.errMsg && this.$message.error(error.errMsg)
      }
    },
    // 返回上一页
    goBack() {
      const backUrl = this.$route.query.back || '/assetInventory'
      this.$router.replace(backUrl)
    },
    
    // 导出数据
    onExport() {
      // 这里参考allPersonBusy.vue的导出方法
      // 实际接口需要根据项目情况调整
      downLoadFile(`/api/drsp_asset/inventory/export?inventoryId=${this.inventoryId}`, `${this.customerOrgName}盘点结果.xlsx`, 'POST')
      
    },
    
    // 初始化图表
    initCharts() {
      // 初始化饼图
      this.initPieChart()
      window.addEventListener('resize', this.handleResize)
    },
    // 初始化饼图
    initPieChart() {
      if (this.$refs.pieChart) {
        this.pieChart = echarts.init(this.$refs.pieChart)
        
        // 使用从接口获取的数据
        const data = this.pieChartData.map(item => {
          return {
            name: item.productName || '',
            value: item.num || 0,
            percentage: item.percentage ? (item.percentage + '%') : '0%',
            productId: item.productId
          }
        })
        
        // 计算总数
        const totalValue = data.reduce((sum, item) => sum + item.value, 0)
        
        // 如果没有数据，显示无数据
        if (totalValue === 0 || data.length === 0) {
          this.isShowPieChart = false
          return
        }
        
        // 获取当前窗口宽度比例
        const screenWidth = window.innerWidth || document.documentElement.clientWidth
        const ratio = screenWidth / 1440 // 基于1920px的设计稿
        
        // 根据窗口大小计算图表位置和大小
        const fontSize = Math.max(12, Math.floor(14 * ratio))
        const legendRight = '20%' // 减小右侧距离，使图例更靠近饼图
        const centerX = '40%' // 将图表中心向右移动，与图例靠近
        
        const option = {
          tooltip: {
            trigger: 'item',
            formatter: '{b}: {c}台 ({d}%)',
            textStyle: {
              fontSize: fontSize
            }
          },
          legend: {
            orient: 'vertical',
            right: legendRight,
            top: 'middle',
            itemWidth: Math.floor(25 * ratio),
            itemHeight: Math.floor(14 * ratio),
            itemGap: Math.floor(10 * ratio),
            textStyle: {
              fontSize: fontSize,
              width: Math.floor(150 * ratio),
              overflow: 'truncate'
            },
            data: data.map(item => item.name),
            formatter: function(name) {
              const item = data.find(item => item.name === name)
              return `${name} ${item.value}台 ${item.percentage}`
            }
          },
          grid: {
            containLabel: true
          },
          series: [
            {
              type: 'pie',
              radius: ['60%', '90%'],
              center: [centerX, '50%'],
              avoidLabelOverlap: false,
              label: {
                show: false
              },
              labelLine: {
                show: false
              },
              data: data.map(item => ({
                value: item.value,
                name: item.name
              })),
              itemStyle: {
                normal: {
                  color: function(params) {
                    const colorList = ['#4a7afe', '#53c3a9', '#ffb94e', '#fb6e6c', '#8494fa']
                    return colorList[params.dataIndex % colorList.length]
                  }
                }
              }
            },
            {
              type: 'pie',
              radius: ['0', '50%'],
              center: [centerX, '50%'],
              label: {
                position: 'center',
                formatter: function() {
                  return '{total|' + totalValue + '}\n{name|产品总数(台)}'
                },
                rich: {
                  total: {
                    fontSize: Math.floor(26 * ratio),
                    fontWeight: 'bold',
                    color: '#000',
                    padding: [0, 0, 5, 0]
                  },
                  name: {
                    fontSize: Math.floor(14 * ratio),
                    color: '#666',
                    padding: [5, 0, 0, 0]
                  }
                }
              },
              data: [
                {
                  value: 1,
                  name: '中心',
                  itemStyle: {
                    color: 'rgba(250,250,250,0)'
                  }
                }
              ]
            }
          ]
        }
        
        this.pieChart.setOption(option)
        this.pieChart.resize()
      }
    },

    // 处理窗口大小改变
    handleResize() {
      this.$nextTick(() => {
        if (this.pieChart) {
          // 重新初始化图表以适应新的窗口大小
          this.initPieChart()
        }
      })
    },
    // 查询资产列表
    async queryList() {
      try {
        let reqData = {
          // pageNo: this.listQuery.pageNo,
          // pageSize: this.listQuery.pageSize,
          status: this.listQuery.status,
          inventoryId: this.inventoryId || '' // 客户所属机构ID
        }
        // if (this.fromJzyd) {
        //   reqData.customerTenantId = this.tenantId || '' // 客户租户ID
        //   reqData.tenantId = this.customerTenantId || '' // 服务商租户ID
        // } else {
        //   reqData.tenantId = this.tenantId || '' // 服务商租户ID
        // }
        this.tableLoading = true
        const res = await getInventoryDeviceList(reqData)
        this.assetList = res || []
        // this.total = res && res.data && res.data.total || 0
        this.tableLoading = false
      } catch (error) {
        error.errMsg && this.$message.error(error.errMsg)
        this.tableLoading = false
      }
    },

    // 改变状态筛选
    changeStatus(item) {
      if (this.listQuery.status === item.status) {
        return
      }
      this.listQuery.status = item.status
      this.listQuery.pageNo = 1
      this.queryList()
    },

    // 查看详情
    viewDetail(row) {
      // this.$message.info(`查看资产 ${row.assetId} 的详情`)
      this.$perHistory.push({
        key: this.$pathKeys.AssetInventoryDeviceDetail,
        query: {
          deviceId: row.deviceId,
          tenantId: this.customerTenantId || this.$store.getters.tenantId
        }
      })
    }
  },
  beforeDestroy() {
    window.removeEventListener('resize', this.handleResize)
    if (this.pieChart) {this.pieChart.dispose()}
  }
}
</script>

<style scoped lang="scss">
.data-overview {
  background: #ffffff !important;
  padding: 20px !important;
  /deep/ .title {
    margin-bottom: 16px !important;
  }
}

/* 自定义导航栏样式 */
.custom-nav-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0 20px;
  height: 62px;
  background: #ffffff;
  box-shadow: 0px 2px 10px 0px rgba(12, 31, 80, 0.08);
  margin-bottom: 20px;
  
  .left-section {
    display: flex;
    align-items: center;
    
    .back-button {
      display: flex;
      align-items: center;
      cursor: pointer;
      
      i {
        font-size: 18px;
        margin-right: 5px;
        color: #333;
      }
      
      span {
        font-size: 14px;
        color: #333;
      }
    }
    
    .divider {
      width: 1px;
      height: 24px;
      background: #dedede;
      margin: 0 15px;
    }
    
    .title-container {
      display: flex;
      align-items: center;
      .title-icon {
        font-size: 30px;
        margin-right: 10px;
        color: #1890ff;
      }
      
      .title-right {
        display: flex;
        flex-direction: column;
        .title-text {
          font-size: 16px;
          font-weight: 500;
          color: #222222;
          line-height: 22px;
        }
        .title-date {
          font-size: 14px;
          color: #666;
          margin-top: 2px;
        }
      }
    }
  }
  
  .right-section {
    display: flex;
    align-items: center;
    
    .el-button {
      padding: 9px 15px;
      border-radius: 4px;
    }
  }
}

.asset-inventory-detail {
  // padding: 20px;
  background: #fafbfc;
  .info-content-wrap {
    padding: 20px;
    padding-top: 0px;
    background: #fafbfc;
  }
  

  .chart-container {
    margin-top: 20px;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    background: #ffffff;
    border-radius: 12px;
    padding: 20px;
    box-sizing: border-box;
    box-shadow: 0 1px 8px rgba(0, 0, 0, 0.03);

    .title {
      width: auto;
      height: 32px;
      font-weight: 600;
      font-size: 20px;
      color: rgba(0, 0, 0, 0.85);
      line-height: 32px;
      text-align: left;
      font-style: normal;
      position: relative;
      padding-left: 18px;
      margin-bottom: 16px;
      letter-spacing: 0.5px;

      &::after {
        position: absolute;
        top: 50%;
        left: 0;
        content: '';
        width: 4px;
        height: 22px;
        background: linear-gradient(to bottom, #317dff, #1890ff);
        transform: translateY(-50%);
        border-radius: 4px;
        box-shadow: 0 2px 6px rgba(49, 125, 255, 0.2);
      }
    }

    .chart-panel {
      flex: 1;
      min-width: 0;
      // height: 320px;
      background: #ffffff;
      border-radius: 12px;
      // padding: 24px; 
      box-sizing: border-box;
      // box-shadow: 0 1px 8px rgba(0, 0, 0, 0.03);
      
      .title {
        width: auto;
        height: 32px;
        font-weight: 600;
        font-size: 20px;
        color: rgba(0, 0, 0, 0.85);
        line-height: 32px;
        text-align: center;
        font-style: normal;
        margin-bottom: 16px;
        letter-spacing: 0.5px;
      }

      .chart-content {
        height: calc(100% - 50px);
        position: relative;

        .chart {
          width: 100%;
          height: 350px;
          min-height: 200px;
          min-width: 300px;
        }

        .no-data-overlay {
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 1;
          background: rgba(255, 255, 255, 0.9);
        }
      }
    }
  }

  .result-section {
    margin-top: 20px;
    background: #ffffff;
    border-radius: 12px;
    padding: 20px;
    box-sizing: border-box;
    box-shadow: 0 1px 8px rgba(0, 0, 0, 0.03);

    .title {
      width: auto;
      height: 32px;
      font-weight: 600;
      font-size: 20px;
      color: rgba(0, 0, 0, 0.85);
      line-height: 32px;
      text-align: left;
      font-style: normal;
      position: relative;
      padding-left: 18px;
      margin-bottom: 16px;
      letter-spacing: 0.5px;

      &::after {
        position: absolute;
        top: 50%;
        left: 0;
        content: '';
        width: 4px;
        height: 22px;
        background: linear-gradient(to bottom, #317dff, #1890ff);
        transform: translateY(-50%);
        border-radius: 4px;
        box-shadow: 0 2px 6px rgba(49, 125, 255, 0.2);
      }
    }
  }

  .fliter {
    margin-bottom: 16px;

    .fliter-item {
      padding: 10px 20px;
      border-radius: 20px;
      background-color: #ffffff;
      border: 1px solid #dbe7ff;
      margin-right: 20px;
      cursor: pointer;

      .fliter-item-title {
        line-height: 20px;
        font-family: PingFangSC-Medium;
        font-size: 14px;
        color: #222222;
        margin-left: 6px;
      }

      .fliter-item-icon {
        color: #98bcff;
      }
    }

    .fliter-item-active {
      background-color: #317dff;
      border: 1px solid #317dff;

      .fliter-item-title {
        color: #ffffff;
      }

      .fliter-item-icon {
        color: #ffffff;
      }
    }
  }

  .content-wrap {
    background: #fff;
    border-radius: 8px;
  }

  .status-normal {
    color: #67c23a;
    i {
      margin-right: 3px;
    }
  }

  .status-surplus {
    color: #409eff;
    i {
      margin-right: 3px;
    }
  }

  .status-loss {
    color: #f56c6c;
    i {
      margin-right: 3px;
    }
  }
}
</style>