<template>
  <div class="app-container main-page monitor-process-page contentSetting event-order-page">
    <div>
      <el-alert class="tip-alert" type="info" show-icon v-if="noResponseNum > 0">
        <span>累计 {{ noResponseNum }} 条超时未响应，请及时处理</span>
        <el-button type="text" class="alert-link" @click="linkResponse">查看</el-button>
      </el-alert>
    </div>
    <div style="display: flex; height: calc(100% - 54px); overflow-y: inherit">
      <OrgCustomerTree @selectOrg="selectOrg" @selectCustomer="selectCustomer"></OrgCustomerTree>
      <div class="page-content">
        <!-- <PageTitle :title="`全部工单（${listQuery.total}）`">
          <el-button size="small" type="primary" v-hasPermission="'add'" @click="tapNewOrder">新建工单</el-button>
          <el-button size="small" type="primary" v-hasPermission="'batExport'" @click="onExport()">批量导出</el-button>
        </PageTitle> -->
        <!-- 头部 -->
        <status-quick-search
          :title="`全部工单（${listQuery.total}）`"
          :provider-merge-status.sync="listQuery.providerMergeStatus"
          :status.sync="listQuery.status"
          :repair-status-filters="OrderStatusList"
          @success="onSearch"
        >
          <template #actions>
            <el-button size="small" type="primary" v-hasPermission="'add'" @click="tapNewOrder">新建工单</el-button>
            <el-button size="small" type="primary" v-hasPermission="'batExport'" @click="onExport()"
              >批量导出</el-button
            ></template
          >
        </status-quick-search>
        <!-- 2.9时间选择 -->
        <OrderTimePicker v-model="listQuery.timeRange" :options="filterTimes" @success="changeTime" />
        <!-- 2.9时间选择 -->
        <div class="table-box filter-line-form">
          <div class="fbe">
            <el-form class="filter-line-form" size="small">
              <FormInput v-model="listQuery.orderNo" placeholder="请输入事项单号"></FormInput>
              <FormSelect
                v-if="listQuery.queryFrameworkType == 1"
                v-model="listQuery.engineerIds"
                multiple
                collapseTags
                :options="engineerList"
                placeholder="请选择工程师"
              />
              <FormSelect
                @change="changeStatus"
                v-model="listQuery.status"
                :options="OrderStatusList"
                placeholder="请选择工单状态"
              />
              <FormSelect
                @change="changeExtStatus"
                v-model="listQuery.extStatus"
                :options="reviseStatusList"
                placeholder="请选择修订状态"
              />
              <el-form-item>
                <AdvancedFilter @click="toggleShowMore" />
              </el-form-item>
              <el-form-item>
                <!-- <el-button type="primary" @click="selectProvider()">选择网点</el-button> -->
                <el-button type="primary" @click="onSearch()">查询</el-button>
                <el-button @click="resetList">重置</el-button>
              </el-form-item>
            </el-form>
            <div class="fec" style="margin-bottom: 20px; white-space: nowrap">
              <span style="padding-right: 10px">不含异常</span>
              <el-switch
                :disabled="tableLoading"
                style="padding-right: 10px"
                v-model="listQuery.abnormalFilter"
                @change="onSearch"
              />
              <span style="padding-right: 10px">包含辖内</span>
              <el-switch :disabled="tableLoading" v-model="listQuery.includeChildAll" @change="onSearch()" />
            </div>
          </div>
          <elf-table
            :column-rules="tableRules"
            :loading="tableLoading"
            bold-head
            :data="list"
            align="left"
            settingHeader
          >
            <!-- 工单号 -->
            <template #orderNo="scope">
              <div style="height: 100%; width: 100%; cursor: pointer" @click="tapOrderNo(scope.row)">
                <el-button type="text">{{ scope.cell }}</el-button>
              </div>
            </template>
            <!-- 工单状态 -->
            <template #statusDesc="{ row }">
              <order-tag :order-status="OrderStatus[row.status]" size="small" />
            </template>
            <!-- 响应状态 -->
            <template #responseStatus="scope">
              <p v-if="scope.cell === '超时'" style="color: red">超时</p>
              <p v-else-if="scope.cell === '正常'" style="color: green">正常</p>
              <p v-else>--</p>
            </template>
            <!-- 工单优先级 -->
            <template #priorityLevelDesc="{ row }">
              <span v-if="row.priorityLevel === 'URGENT'" style="color: red">紧急</span>
              <span v-else-if="row.priorityLevel === 'HIGH'" style="color: #8400ff">重要</span>
              <span v-else-if="row.priorityLevel === 'NORMAL'" style="color: blue">一般</span>
              <span v-else>--</span>
            </template>
          </elf-table>
          <pagination
            :total="listQuery.total"
            :pageNo.sync="listQuery.pageNo"
            :pageSize.sync="listQuery.pageSize"
            @pageChange="queryList"
            padding="20px 20px 0 20px"
          />
        </div>
      </div>
    </div>
    <!-- 选择客户 -->
    <!-- <ChooseClient ref="chooseClient" v-model="listQuery.customerIds" @submit="queryList()"></ChooseClient> -->
    <!-- 导出弹窗 -->
    <ExportDialog ref="exportDialog"></ExportDialog>
    <FilterDrawer :visible.sync="isShowMoreSearch" @confirm="onSearch" @reset="resetList">
      <el-form class="filter-line-form" size="small" style="padding-top: 10px" label-width="120px">
        <FormSelect title="事项类型" v-model="listQuery.typeId" :options="matterTypeList" />
        <FormSelect title="工单优先级" v-model="listQuery.priorityLevel" :options="orderPriorityList" />
        <FormSelect title="签到方式" v-model="listQuery.signTypeDesc" :options="signTypeList" />
        <FormSelect title="完工签到" v-model="listQuery.finishSignTypeDesc" :options="finishSignTypeList" />
        <FormSelect title="响应状态" v-model="listQuery.responseStatus" :options="responseStatusList" />
      </el-form>
    </FilterDrawer>
  </div>
</template>

<script>
import AdvancedFilter from '@/components/AdvancedFilter/AdvancedFilter.vue'
import FilterDrawer from '@/components/FilterDrawer/FilterDrawer.vue'
import StatusQuickSearch from '@/views/order/repair/components/StatusQuickSearch.vue'
import PageTitle from '@/components/pageTitle'
import childTreeIndex from '@/components/orgTree/childTreeIndex'
import OrgCustomerTree from '@/components/orgTree/orgCustomerTree'
import Pagination from '@/components/pagination/contentSettingStyle'
import ElfTable from '@/components/elfTable'
import { OrderStatus, OrderDueStatusList, OrderStatusList } from '@/config/enums'
import OrderTag from '@/views/inspectionOrder/components/orderTag.vue'
import ApiCustomer from '@/apis/customer'
import ApiOrder from '@/apis/order'
import ApiMatter from '@/apis/matter'
import { FormSelect, FormInput } from '@/components/form'
import {
  orderPriorityList,
  itemTableRules,
  orderFilterTimes,
  responseStatusList,
  settledNeedList,
  signTypeList
} from './formdes'
// import ChooseClient from "@/components/customerSelect/chooseClient.vue"
import ExportDialog from '@/views/order/components/exportDialog.vue'
import OrderTimePicker from '@/components/OrderTimePicker'
import { reviseStatusList } from '@/utils/enum'
export default {
  name: 'inspectionOrder',
  components: {
    OrgCustomerTree,
    childTreeIndex,
    PageTitle,
    OrderTag,
    Pagination,
    ElfTable,
    FormSelect,
    FormInput,
    // ChooseClient,
    ExportDialog,
    OrderTimePicker,
    StatusQuickSearch,
    AdvancedFilter,
    FilterDrawer
  },
  data() {
    return {
      noResponseNum: 0,
      responseStatusList,
      reviseStatusList,
      signTypeList,
      finishSignTypeList: [
        { key: '现场完工', label: '现场完工' },
        { key: '异地完工', label: '异地完工' }
      ],
      filterTimes: orderFilterTimes,
      OrderStatusList,
      OrderStatus,
      OrderDueStatusList,
      list: [],
      tableRules: itemTableRules,
      tableLoading: false,
      listQuery: {
        pageNo: 1,
        pageSize: 10,
        total: 0,
        orderNo: '',
        maintainName: '',
        engineerIds: [],
        beginTime: '',
        endTime: '',
        customerId: '', // 网点id
        providerId: '', // 站点id
        queryFrameworkType: 1, // 查询架构类型（1：站点架构，2：网点架构）
        queryTimeType: 8, //默认是按完工时间
        status: null,
        responseStatus: '',
        includeChildAll: true,
        abnormalFilter: true,
        extStatus: ''
      },
      engineerList: [],
      isShowMoreSearch: false,
      settledNeedList,
      matterTypeList: [], // 事项类型
      orderPriorityList, // 工单优先级
      activeName: '站点架构', // 当前活跃的tab
      isCollapse: false // 树是否处于收缩状态
    }
  },
  activated() {
    this.queryList()
  },
  mounted() {
    this.queryList()
    this.getMatterTypeList()
  },
  watch: {
    $route(to) {
      if (to.path === '/repairOrder/orderList/inspectionOrderList') {
        this.queryList()
      }
    }
  },
  methods: {
    // 改变修订状态
    changeExtStatus(val) {
      this.listQuery.extStatus = val
      this.onSearch()
    },
    changeStatus() {
      this.listQuery.providerMergeStatus = null
      this.onSearch()
    },
    // 时间选择组件
    changeTime(e) {
      this.listQuery = { ...this.listQuery, ...e }
      this.onSearch()
    },
    ///*************** 1. 进场请求 ***************
    //1.1进场请求 - 机构切换事件
    async selectOrg(e) {
      if (!e) return false
      this.listQuery.providerId = e ? e.id : ''
      this.listQuery.customerId = ''
      this.listQuery.queryFrameworkType = 1
      this.listQuery.engineerIds = []
      this.onSearch()
    },
    selectCustomer(e) {
      this.listQuery.customerId = e ? e.id : ''
      this.listQuery.providerId = ''
      this.listQuery.queryFrameworkType = 2
      this.listQuery.engineerIds = []
      this.onSearch()
    },
    //1.2进场请求 - 查询按钮
    onSearch() {
      this.listQuery.pageNo = 1
      this.getEngineerListWithProvider()
      this.queryList()
    },
    //1.3进场请求 - 重置按钮
    resetList() {
      this.listQuery = {
        pageNo: 1,
        pageSize: 10,
        total: 0,
        orderNo: '',
        maintainName: '',
        providerId: this.listQuery.providerId,
        customerId: this.listQuery.customerId,
        queryFrameworkType: this.listQuery.queryFrameworkType,
        engineerIds: [],
        beginTime: '',
        endTime: '',
        queryTimeType: 8, //默认是按完工时间
        status: null,
        // customerIds: [],
        responseStatus: '',
        includeChildAll: true,
        providerMergeStatus: null,
        abnormalFilter: true,
        extStatus: ''
      }
      this.getEngineerListWithProvider()
      this.queryList()
    },
    // 查询事项单列表
    queryList() {
      this.tableLoading = true
      this.getOrderNotResponseStat()
      ApiMatter.matterOrderPage(this.listQuery)
        .then((res) => {
          this.tableLoading = false
          this.list = res.result || []
          this.listQuery.total = res.total || 0
        })
        .catch((err) => {
          this.tableLoading = false
          err.errMsg && this.$message.error(err.errMsg)
        })
    },
    // 获取事项类型
    getMatterTypeList() {
      ApiMatter.matterTypeList({}).then((res) => {
        res.result.forEach((x) => {
          x.label = x.name
          x.key = x.id
        })
        this.matterTypeList = res.result
      })
    },
    // 查询超时未处理订单
    async getOrderNotResponseStat() {
      const res = await ApiOrder.getOrderNotResponseStat({ orderType: 4 })
      this.noResponseNum = res || 0
    },
    //1.5进场请求 - 查询工程师
    async getEngineerListWithProvider() {
      try {
        const { result } = await ApiCustomer.engineerListWithProvider({
          providerId: this.listQuery.providerId,
          includeChildAll: this.listQuery.includeChildAll
        })
        this.engineerList = result
        this.engineerList.forEach((v) => {
          v.label = v.name
          v.key = v.userNo
        })
      } catch (e) {
        this.engineerList = []
      }
    },
    ///*************** 2. 按钮事件 ***************
    //2.1按钮事件 - 打开选择客户弹窗
    // selectProvider() {
    //   this.$refs.chooseClient.drawerVisible = true
    // },
    //2.2按钮事件 - 点击新建工单
    tapNewOrder() {
      this.$router.push('/eventOrder/addEventOrder')
    },
    //2.3按钮事件 - 批量导出
    onExport() {
      this.$refs.exportDialog.initColumns({
        url: '/api/drsp_elf/matter/order/custom_export',
        name: '事项单报表.xlsx',
        params: { ...this.listQuery }
      })
    },
    //2.4按钮事件 - 点击工单去巡检单详情页
    tapOrderNo(row) {
      this.$perHistory.push({
        key: this.$pathKeys.EventOrderDetail,
        query: { orderNo: row.orderNo, childOrderId: row.childOrderId }
      })
    },
    //2.5 点击未响应工单
    linkResponse() {
      //待回复

      this.listQuery.responseStatus = 1
      this.onSearch()
    },
    //2.6 切换显示隐藏
    toggleShowMore() {
      this.isShowMoreSearch = !this.isShowMoreSearch
    },
    /**
     * 点击树收缩功能
     */
    onCollapse(flag) {
      this.isCollapse = flag
    }
  }
}
</script>

<style scoped lang="scss">
.monitor-process-page {
  padding: 0;
  overflow: hidden;

  .centered-tabs {
    width: 257px;
    /* 可以根据需要调整容器宽度 */
    display: flex;
    justify-content: center;
    padding: 16px;
  }

  .custom-tabs {
    width: 257px;
    /* 设置整个 el-tabs 宽度 */
    height: 60px;
    border-right: 1px solid #eceef5;
    border-bottom: 1px solid #eceef5;

    /deep/ .el-tabs__nav-wrap::after {
      background-color: #fff;
    }

    /deep/ .el-tabs__nav {
      display: flex;
      justify-content: center;
    }

    /deep/ .el-tabs__item {
      flex: 1;
      text-align: center;
      width: auto;
      /* 确保 el-tab 的宽度随内容自适应 */
      min-width: 100px;
      /* 设定最小宽度，避免过小 */
    }

    /deep/ .el-tabs__header {
      height: 100%;
    }

    /deep/ .el-tabs__header {
      padding: 0 16px;
    }

    /deep/ .el-tabs__nav-scroll,
    /deep/ .el-tabs__nav,
    /deep/ .el-tabs__nav-wrap {
      height: 100%;
      line-height: 100%;
    }

    /deep/ .el-tabs__item {
      transform: translateY(15px) !important;
    }

    /deep/ .el-tabs__active-bar {
      width: 42px !important;
      left: 20px !important;
    }
  }

  .page-content {
    position: relative;
    flex: 1;
    padding: 20px;
    box-sizing: border-box;
    height: calc(100vh - 58px - 44px);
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
</style>

<style lang="css">
#app .layout-warp .content-wrap .event-order-page {
  overflow-y: hidden !important;
}
</style>
