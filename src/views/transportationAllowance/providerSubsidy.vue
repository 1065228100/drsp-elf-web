<template>
  <div class="app-container main-page monitor-process-page contentSetting">
    <OrgTree
      class="treeBox"
      ref="orgTree"
      @selectOrg="selectOrg"
      @onCollapse="changeCollapse"
      placeholder="请输入机构名称查询"
    />
    <div class="page-content">
      <performance-title-line ref="performanceTitle" :title="title" @parameChange="parameChange" @onReset="onReset" />
      <el-divider></el-divider>
      <!-- 2、数据显示卡 -->
      <div class="data_screening" v-show="!$route.query.providerName">
        <div class="item" v-for="(item, index) in dataScreeningList" :key="index">
          <div class="item_title">
            <h2>{{ item.name }}</h2>
            <div class="item_proportion">
              环比
              <span v-if="item.lastPeriodValue !== 0" :class="{ colorRed: item.rate > 0, colorGreen: item.rate < 0 }">
                {{ item.rate > 0 ? `+` : '' }}
                <!-- 判断item.rate是不是数字类型 -->
                <count-to
                  v-if="params.queryCycle !== 'CUSTOM' && typeof item.rate === 'number'"
                  :start-val="0"
                  :decimals="2"
                  :end-val="item.rate"
                  :duration="1000"
                />
                <span v-else>---</span>
              </span>
              <span v-else>---</span>
              %
            </div>
          </div>
          <div class="item_num">
            <count-to :start-val="0" :end-val="item.curPeriodValue" :duration="1000" />
          </div>
        </div>
      </div>
      <!-- 2、数据显示卡 -->

      <div class="search-box">
        <div class="back_btn" v-show="$route.query.providerName">
          <el-button class="search-btn" size="mini" type="primary" @click="goBack">返回</el-button>
          <el-input
            size="small"
            placeholder="请输入工单号"
            v-model="orderNo"
            suffix-icon="el-icon-search"
            clearable
            maxlength="20"
          />
          <el-button style="margin-left: 10px" size="mini" type="primary" @click="statOrderProviderDetailsAPI"
            >查询</el-button
          >
          <el-button class="reset-btn" size="mini" @click="onReset">重置</el-button>
        </div>
        <!-- 导出和包含下级 -->
        <div class="export">
          <el-button class="search-btn" size="mini" type="primary" v-hasPermission="'export'" @click="onExport"
            >导出</el-button
          >
          <span style="padding-right: 10px" v-if="!$route.query.providerName"> 包含下级</span>
          <el-switch v-model="includeChildAll" v-if="!$route.query.providerName" />
        </div>
        <!-- 导出和包含下级 -->
      </div>
      <!-- 服务站绩效-->
      <el-table
        border
        :data="list"
        style="width: 100%"
        v-loading="tableLoading"
        v-if="!$route.query.providerName"
        key="performance"
      >
        <el-table-column prop="rankNo" label="排名" width="100">
          <template slot-scope="{ row, $index }">
            {{ row.name !== '统计合计' ? $index + 1 : '统计合计' }}
          </template>
        </el-table-column>
        <el-table-column prop="name" label="服务站" :show-overflow-tooltip="true" min-width="160">
          <template slot-scope="{ row }">
            <el-button v-if="row.name != '统计合计'" type="text" style="color: #317dff" @click="reloadPage(row)">
              {{ row.name }}
            </el-button>
          </template>
        </el-table-column>
        <el-table-column prop="originalCount" label="公里数总数" min-width="160" />
        <el-table-column prop="subsidyScoreTotal" label="公里数补贴总金额" min-width="160" />
        <el-table-column prop="orderNum" label="工单总数" min-width="160" />
      </el-table>
      <!-- 服务站绩效-->

      <!-- 服务站绩效明细 -->
      <template v-else>
        <el-table border :data="detailList" style="width: 100%" v-loading="tableLoading" key="performanceDetailed">
          <el-table-column prop="date" :label="`${$route.query.providerName}-工单补贴表`" align="center">
            <el-table-column type="index" label="ID" width="100" />

            <el-table-column prop="orderNo" label="工单编号" min-width="180">
              <template slot-scope="{ row }">
                <el-button type="text" style="color: #317dff" @click="orderNoDetail(row)">
                  {{ row.orderNo }}
                </el-button>
              </template>
            </el-table-column>
            <el-table-column prop="orderTypeDesc" :key="dropdownActive" align="center" label="工单类型" width="150">
              <template slot="header">
                <el-dropdown trigger="click" @command="changeDropdown">
                  <p class="headerSlot fc">
                    <span>工单类型</span>
                    <img src="@/assets/imgs/filter.png" alt="" />
                  </p>
                  <el-dropdown-menu slot="dropdown">
                    <el-dropdown-item
                      v-for="item in dropdownList"
                      :class="{ 'dropdown-item-active': dropdownActive == item.key }"
                      :key="item.key"
                      :command="item.key"
                    >
                      {{ item.title }}
                    </el-dropdown-item>
                  </el-dropdown-menu>
                </el-dropdown>
              </template>
            </el-table-column>
            <el-table-column prop="originalCount" label="公里数总数" min-width="160" />
            <el-table-column prop="subsidyScore" label="公里数补贴总金额" min-width="160" />
          </el-table-column>
        </el-table>
        <pagination
          :total="total"
          :pageNo.sync="pageNo"
          :pageSize.sync="pageSize"
          @pageChange="pageChange"
          padding="20px 20px 0 20px"
        />
      </template>
      <!-- 服务站绩效明细 -->
    </div>
    <!-- 维修单电子工单弹窗 -->
    <repair-order-preview-detail v-if="wxPreviewVisible" :orderNo="previewOrderNo" :visible.sync="wxPreviewVisible" />
    <!-- 巡检单电子工单弹窗 -->
    <inspection-order-preview-detail
      v-if="xjPreviewVisible"
      :orderNo="previewOrderNo"
      :visible.sync="xjPreviewVisible"
    />
  </div>
</template>

<script>
import countTo from 'vue-count-to'

import dayjs from 'dayjs'
import OrderMenu from '@/views/analyse/components/orderMenu.vue'
import Pagination from '@/components/pagination/contentSettingStyle'
import ElfTable from '@/components/elfTable'
// import { OrderDueStatusList, OrderDueStatus } from '@/config/enums'
// import OrderTag from '../components/orderTag'
import ApiAnalyes from '@/apis/analyes'
// import OrderDueTag from '../components/orderDueTag'
// import OrderProgress from '../components/orderProgress'
// import formdes from './formdes'
import RepairOrderPreviewDetail from '@/views/OrderPreviewDetail/repairOrderPreviewDetail.vue' // 电子单预览详情

import downLoadFile from '@/utils/downLoadFile'
import Utils from '@/utils'
import PerformanceTitleLine from '@/views/analyse/components/PerformanceTitleLine.vue'
import OrgTree from '@/components/orgTree/childTreeIndex.vue' // 站点
import InspectionOrderPreviewDetail from '@/views/OrderPreviewDetail/inspectionOrderPreviewDetail.vue' // 巡检单电子工单弹窗

export default {
  name: 'providerSubsidy',
  components: {
    // OrderDueTag,
    // OrderTag,
    Pagination,
    ElfTable,
    OrderMenu,
    // OrderProgress,
    PerformanceTitleLine,
    OrgTree,
    countTo,
    RepairOrderPreviewDetail,
    InspectionOrderPreviewDetail
  },
  data() {
    return {
      dayjs,
      list: [],
      detailList: [],
      tableLoading: false,
      total: 0,
      maintainList: [],
      serviceStationList: [],
      params: {},
      dropdownList: [
        { title: '全部 ', key: null },
        { title: '维修单 ', key: 1 },
        { title: '工程单', key: 2 },
        { title: '巡检单', key: 3 },
        { title: '事项单', key: 4 },
        { title: '值守单', key: 5 }
      ],
      dropdownSourceList: [
        { title: '全部 ', key: null },
        { title: '审核 ', key: 1 },
        { title: '修订', key: 2 }
      ],
      dropdownActive: null,
      dropdownSourceActive: null,
      dataScreeningList: [],
      screeningList: [
        { title: '绩效总值 ', key: 0 },
        { title: '维修单 ', key: 1 },
        { title: '工程单', key: 2 },
        { title: '巡检单', key: 3 },
        { title: '事项单', key: 4 }
      ],
      includeChildAll: true,
      providerId: '',
      orderNo: '',
      pageNo: 1,
      pageSize: 10,
      // rowParams: {},
      performanceSum: 0,
      wxPreviewVisible: false,
      previewOrderNo: '', // 电子单预览
      xjPreviewVisible: false // 巡检单电子工单弹窗
    }
  },
  watch: {
    includeChildAll() {
      this.pageNo = 1
      if (!this.$route.query.providerName) {
        return this.onSearch()
      }
      this.statOrderProviderDetailsAPI()
    }
  },
  mounted() {},
  // activated() {
  //   if (!this.$route.query.providerName) {
  //     return this.onSearch()
  //   }
  //   this.statOrderProviderDetailsAPI()
  //   // 联动左侧树
  //   this.changeOrgTree()
  // },
  filters: {
    formatDate(time) {
      return dayjs(+time).format('YYYY-MM-DD HH:mm:ss')
    }
  },
  computed: {
    title() {
      const { providerName } = this.$route.query
      if (providerName) return `“${providerName}”服务站补贴明细`
      return '服务站补贴统计'
    },
    preUrl() {
      const preUrlMap = {
        development: 'http://localhost:8783',
        testing: 'https://tdrsp-elf.imyxg.com',
        production: 'https://drsp-elf.imyxg.com'
      }
      const nodeEnv = process.env.NODE_ENV
      return preUrlMap[nodeEnv]
    }
  },
  methods: {
    async selectOrg(e) {
      console.log('selectOrg')
      this.pageNo = 1
      this.providerId = e.id
      this.orderNo = ''
      if (!this.$route.query.providerName) {
        return this.onSearch()
      }
      // this.rowParams.providerId = e.id
      // this.$router.push(`/analyse/performancesta?providerId=${e.id}&providerName=${e.name}`)
      // 修改router的参数 不使用push跳转
      this.$route.query.providerId = e.id
      this.$route.query.providerName = e.name

      this.statOrderProviderDetailsAPI()
    },
    async changeCollapse(e) {},
    //时间组件切换
    parameChange(query) {
      this.params = { ...query }
      this.pageNo = 1
      if (!this.$route.query.providerName) {
        return this.onSearch()
      }
      this.statOrderProviderDetailsAPI()
    },
    // 搜索
    async onSearch() {
      if (!this.providerId || !this.params.beginTime) {
        return
      }
      try {
        this.tableLoading = true
        const { periodChanges, providerSubsidyStats } = await ApiAnalyes.getTrafficSubsidyList({
          ...this.params,
          includeChildAll: this.includeChildAll,
          providerId: this.providerId
        })

        periodChanges.forEach((element) => {
          this.screeningList.forEach((item) => {
            if (element.type == item.key) {
              element.name = item.title
            }
          })
        })
        if (this.params.queryCycle === 'CUSTOM') {
          // 当选中自定义后， 下列数据显示框   环比失效，显示“-”
          periodChanges.forEach((item) => {
            item.rate = '---'
          })
        }
        this.dataScreeningList = periodChanges || []
        this.list = providerSubsidyStats || []
      } catch (error) {
        error.errMsg && this.$message.error(error.errMsg)
      } finally {
        this.tableLoading = false
      }
    },
    //5 - 导出事件
    async onExport() {
      let params = { ...this.params }
      let url = '/api/drsp_elf'
      let name = ''
      if (!this.$route.query.providerName) {
        // 服务站绩效概览
        name = '服务站补贴统计.xlsx'
        url += '/performance/stat/provider/subsidy/stat/export' // 服务站绩效概览
        params = { ...params, includeChildAll: this.includeChildAll, providerId: this.providerId }
      } else {
        // 租户服务站明细
        name = `${this.$route.query.providerName}-工单补贴表.xlsx`
        url += '/performance/subsidy/list/export'
        params = {
          ...params,
          // includeChildAll: this.includeChildAll, // 是否包含子级
          providerId: this.$route.query.providerId, // 服务站id
          orderNo: this.orderNo, // 工单号
          orderType: this.dropdownActive, // 工单类型
          source: this.dropdownSourceActive, // 工单来源
          pageNo: 1, // 当前页
          pageSize: 100000
        }
      }
      console.log(url, params, name)
      downLoadFile(url, name, 'POST', { ...params })
    },
    //6 - 切换页面
    reloadPage(row, index) {
      const { id, name } = row
      this.$router.push(`/transportationAllowance/providerSubsidy?providerId=${id}&providerName=${name}`)
      // this.rowParams = { ...row }
      this.pageNo = 1
      this.statOrderProviderDetailsAPI()
    },
    //7 - 员工绩效 切换工单类型
    changeDropdown(index) {
      this.pageNo = 1
      this.dropdownActive = index
      this.$forceUpdate()
      this.statOrderProviderDetailsAPI()
    },
    changeSourceDropdown(index) {
      this.pageNo = 1
      this.dropdownSourceActive = index
      this.$forceUpdate()
      this.statOrderProviderDetailsAPI()
    },
    goBack() {
      // this.providerId = this.rowParams.providerId
      this.orderNo = ''
      this.dropdownActive = null
      this.dropdownSourceActive = null
      const path = this.$route.query.back || `/transportationAllowance/providerSubsidy`
      this.$router.push(path)
      this.onSearch()
    },
    orderNoDetail({ orderNo }) {
      this.previewOrderNo = orderNo
      if (orderNo.includes('WX')) {
        this.wxPreviewVisible = true
      }
      if (orderNo.includes('XJ')) {
        this.xjPreviewVisible = true
      }
    },
    //
    async onReset() {
      this.orderNo = ''
      this.statOrderProviderDetailsAPI()
      // this.params = { ...params }
      // if (!this.$route.query.providerName) {
      //   await this.$refs.orgTree.getOrgAllChildrenTree()
      //   return this.onSearch()
      // }
      // this.includeChildAll = true
      // this.dropdownActive = null
      // this.dropdownSourceActive = null
      // this.$forceUpdate()
      // this.statOrderProviderDetailsAPI()
    },
    async statOrderProviderDetailsAPI() {
      try {
        if (!this.$route.query.providerId || !this.params.beginTime) {
          return
        }
        this.tableLoading = true
        // const { providerId } = this.rowParams
        const obj = {
          ...this.params, // 搜索参数
          // includeChildAll: this.includeChildAll, // 是否包含子级
          providerId: this.$route.query.providerId, // 服务站id
          orderNo: this.orderNo, // 工单号
          orderType: this.dropdownActive, // 工单类型
          source: this.dropdownSourceActive, // 工单来源
          pageNo: this.pageNo, // 当前页
          pageSize: this.pageSize //
        }
        // if (this.beginTime) {
        //   obj.beginTime = this.beginTime
        //   obj.endTime = this.endTime
        // }
        const { result, total } = await ApiAnalyes.getProviderUserTrafficSubsidyPage(obj)
        this.changeOrgTree()
        this.detailList = result
        console.log(result, total)
        // this.performanceSum = performanceSum
        this.total = total
      } catch (error) {
        error.errMsg && this.$message.error(error.errMsg)
      } finally {
        this.tableLoading = false
      }
    },
    pageChange() {
      this.statOrderProviderDetailsAPI()
    }, // 树切换
    changeOrgTree() {
      const providerId = this.$route.query.providerId || this.providerId
      this.providerId = providerId
      this.$refs.orgTree.orgId = providerId
      this.$nextTick(() => {
        this.$refs.orgTree.$refs.tree.setCurrentKey(providerId)
      })
    }
  }
}
</script>

<style scoped lang="scss">
.monitor-process-page {
  padding: 0;
  overflow: hidden;
  display: flex;
}
.page-content {
  position: relative;
  flex: 1;
  padding: 20px;
  box-sizing: border-box;
  height: calc(100vh - 58px);
  overflow-y: auto;
}
.order-page {
  padding: 20px;

  .order-title-line {
    height: 64px;
    padding: 15px 20px;
    display: flex;
    justify-content: space-between;
    border-bottom: 1px solid #ccc;

    .title {
      height: 34px;
      line-height: 34px;
      font-weight: bold;
      font-size: 16px;
    }
  }

  .tip-alert {
    font-size: 14px;

    i {
      font-size: 14px;
    }

    .alert-link {
      padding: 0;
      margin-left: 20px;
    }
  }
}

.div-title {
  display: flex;

  .ul-select {
    width: 156px;
    height: 28px;
    background: #f3f5f7;
    display: flex;
    align-items: center;
    margin-right: 16px;
  }

  .li-select {
    width: 48px;
    height: 22px;
    line-height: 22px;
    border-radius: 2px;
    text-align: center;
    font-size: 12px;
    margin-left: 6px;
    cursor: pointer;
  }

  .li-active {
    background: #ffffff;
    color: #1664ff;
  }
}

/deep/.el-dropdown-menu__item:focus,
.el-dropdown-menu__item:not(.is-disabled):hover {
  background-color: #dfe9ff;
  color: #165dff;
}

.elBtn {
  padding: 7px 20px;
}

.elf-table-box {
  width: 100%;
  overflow: auto;
}

.el-table--border {
  border-top: none;
  border-bottom: 1px solid #e3e5ed;
}

/deep/ .el-table thead.is-group th.el-table__cell {
  background: #f1f3fb;
  border-bottom: 1px solid #e3e5ed;
  border-right: 1px solid #e3e5ed;
  font-size: 14px;
  font-family: PingFangSC-Medium;
  color: #252b3a !important;
}

/deep/.contentSetting .el-table th .cell,
.contentSettingDialog .el-table th .cell {
  font-size: 14px;
  font-family: PingFangSC-Medium;
  color: #252b3a !important;
}

.fc {
  display: flex;
  align-items: center;
}

.headerSlot {
  font-size: 14px;
  font-family: PingFangSC-Medium;
  color: #252b3a;
  cursor: pointer;
  width: 70px;

  img {
    width: 14px;
    height: 14px;
  }
}

.dropdown-item {
  width: 146px;
  height: 32px;
  background: #fff;
  color: #273849;
}

.dropdown-item-active {
  background-color: #dfe9ff;
  color: #165dff;
}
/******* 2.7.2********/
.data_screening {
  display: flex;
  margin-bottom: 24px;
  white-space: nowrap;
  flex-wrap: wrap;
  gap: 20px;

  .item {
    padding: 24px;
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    justify-content: space-between;
    height: 120px;
    min-width: 240px;
    background: linear-gradient(145deg, #ffffff, #f8f9fa);
    border-radius: 12px;
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
    transition: all 0.3s ease;
    border: 1px solid rgba(227, 229, 237, 0.6);
    margin: 0;

    &:hover {
      transform: translateY(-2px);
      box-shadow: 0 8px 16px rgba(0, 0, 0, 0.08);
    }
  }

  .item_title {
    width: 100%;
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 8px;

    h2 {
      font-size: 16px;
      color: #1f2937;
      font-weight: 500;
      margin: 0;
    }

    .item_proportion {
      display: flex;
      align-items: center;
      gap: 4px;
      font-size: 13px;
      color: #6b7280;
      padding: 4px 8px;
      background: rgba(243, 244, 246, 0.8);
      border-radius: 6px;

      .colorRed {
        color: #dc2626;
        font-weight: 500;
      }

      .colorGreen {
        color: #059669;
        font-weight: 500;
      }
    }
  }

  .item_num {
    font-size: 28px;
    color: #1f2937;
    font-weight: 600;
    margin: 0;
    line-height: 1.2;
  }
}
.search-box {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 24px;
  position: relative;
  .back_btn {
    display: flex;
  }
  .search-btn {
    margin-right: 20px;
  }
  .export {
    position: absolute;
    right: 0;
  }
}
/deep/.dropdown-item-active {
  background-color: #dfe9ff;
  color: #165dff;
}
.not-issued,
.issued {
  border-radius: 12px;
  background-color: #6bb4e3;
  color: #fff;
  width: 60px;
  height: 28px;
  display: flex;
  justify-content: center;
  align-items: center;
  position: absolute;
  top: 11px;
  left: 36px;
}
.issued {
  background-color: #3acb75;
}
</style>
