<template>
  <div class="app-container main-page contentSetting">
    <el-alert class="tip-alert" type="info" show-icon v-if="noResponseNum > 0" @close="noResponseNum = 0">
      <span>累计 {{ noResponseNum }} 条超时未响应，请及时处理</span>
      <el-button type="text" class="alert-link" @click="linkResponse">查看</el-button>
    </el-alert>
    <div style="display: flex">
      <OrgCustomerTree @selectOrg="selectOrg" @selectCustomer="selectCustomer"></OrgCustomerTree>
      <div class="page-content" :class="{ 'page-content-noResponseNum': noResponseNum <= 0 }">
        <!-- <PageTitle :title="`巡检单（${listQuery.total}）`">
          <el-button size="small" type="primary" @click="tapNewOrder">新建工单</el-button>
          <el-button size="small" type="primary" @click="onExport()">批量导出</el-button>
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
            <el-button size="small" type="primary" @click="tapNewOrder">新建工单</el-button>
            <el-button size="small" type="primary" @click="onExport()">批量导出</el-button>
          </template>
        </status-quick-search>
        <!-- 2.9时间选择 -->
        <OrderTimePicker v-model="listQuery.timeRange" :options="filterTimes" @success="changeTime" />
        <!-- 2.9时间选择 -->
        <div class="table-box filter-line-form">
          <div class="fbe">
            <el-form class="filter-line-form" size="small">
              <FormInput v-model="listQuery.orderNo" placeholder="请输入巡检单号"></FormInput>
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
              <FormSelect
                v-if="listQuery.providerId"
                v-model="listQuery.engineerIds"
                multiple
                collapseTags
                :options="engineerList"
                placeholder="请选择工程师"
              />
              <el-form-item>
                <AdvancedFilter @click="toggleShowMore" />
              </el-form-item>
              <el-form-item>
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
            <template slot-scope="scope" slot="orderNo">
              <div style="height: 100%; width: 100%; cursor: pointer" @click="tapOrderNo(scope.row)">
                <el-button type="text">{{ scope.cell }}</el-button>
              </div>
            </template>
            <!-- 工单状态 -->
            <template slot-scope="{ row }" slot="statusDesc">
              <order-tag :order-status="OrderStatus[row.status]" :label="row.statusDesc" size="small" />
            </template>
            <!-- 响应状态 -->
            <template slot-scope="scope" slot="responseStatus">
              <p v-if="scope.cell === '超时'" style="color: red">超时</p>
              <p v-else-if="scope.cell === '正常'" style="color: green">正常</p>
              <p v-else>--</p>
            </template>
            <template slot="taskStatusDesc" slot-scope="{ row }">
              <OrderTag
                :order-status="inspectionTaskStatusMap[row.taskStatus]"
                :label="row.taskStatusDesc"
                size="small"
              />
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
    <!-- 导出弹窗 -->
    <ExportDialog ref="exportDialog"></ExportDialog>
    <FilterDrawer :visible.sync="isShowMoreSearch" @confirm="onSearch" @reset="resetList">
      <el-form class="filter-line-form" size="small" style="padding-top: 10px" label-width="120px">
        <FormInput title="项目名称" v-model="listQuery.maintainName" placeholder="请输入项目名称"></FormInput>
        <FormInput title="任务名称" v-model="listQuery.taskName" placeholder="请输入任务名称"></FormInput>
        <FormSelect title="是否收费" v-model="listQuery.settledNeed" :options="settledNeedList" />
        <FormSelect title="响应状态" v-model="listQuery.responseStatus" :options="responseStatusList" />
        <FormSelect title="签到方式" v-model="listQuery.signTypeDesc" :options="signTypeList" />
        <FormSelect title="完工签到" v-model="listQuery.finishSignTypeDesc" :options="finishSignTypeList" />
      </el-form>
    </FilterDrawer>
  </div>
</template>

<script>
import AdvancedFilter from '@/components/AdvancedFilter/AdvancedFilter.vue'
import FilterDrawer from '@/components/FilterDrawer/FilterDrawer.vue'
import OrderTimePicker from '@/components/OrderTimePicker'
import PageTitle from '@/components/pageTitle'
import OrgCustomerTree from '@/components/orgTree/orgCustomerTree'
import Pagination from '@/components/pagination/contentSettingStyle'
import ElfTable from '@/components/elfTable'
import { OrderStatus, OrderDueStatusList, OrderStatusList } from '@/config/enums'
import OrderTag from '@/views/inspectionOrder/components/orderTag.vue'
import ApiInspection from '@/apis/inspection'
import ApiCustomer from '@/apis/customer'
import ApiOrder from '@/apis/order'
import { FormSelect, FormInput } from '@/components/form'
import {
  inspectionFormRules,
  inspectionFilterTimes,
  responseStatusList,
  settledNeedList,
  signTypeList
} from './formdes'
import StatusQuickSearch from '@/views/order/repair/components/StatusQuickSearch.vue'
import { inspectionTaskStatusMap } from '@/views/inspectionOrder/inspectionTasks/formdes.js'
import ExportDialog from '@/views/order/components/exportDialog.vue'
import { reviseStatusList } from '@/utils/enum'
export default {
  name: 'inspectionOrder',
  components: {
    OrgCustomerTree,
    PageTitle,
    OrderTag,
    Pagination,
    ElfTable,
    FormSelect,
    FormInput,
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
      filterTimes: inspectionFilterTimes,
      OrderStatusList,
      OrderStatus,
      OrderDueStatusList,
      list: [],
      tableRules: inspectionFormRules,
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
        queryTimeType: 8, //默认是按完工时间
        status: null,
        customerIds: [],
        responseStatus: '',
        includeChildAll: true,
        abnormalFilter: true,
        providerMergeStatus: null
      },
      engineerList: [],
      isShowMoreSearch: false,
      settledNeedList,
      signTypeList,
      finishSignTypeList: [
        { key: '现场完工', label: '现场完工' },
        { key: '异地完工', label: '异地完工' }
      ],
      inspectionTaskStatusMap
    }
  },
  watch: {
    $route(to) {
      if (to.path == '/repairOrder/orderList/inspectionOrderList') {
        this.queryList()
      }
    }
  },
  activated() {
    this.listQuery.providerId && this.queryList()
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
      this.listQuery.customerId = ''
      this.listQuery.providerId = e.id
      this.listQuery.engineerIds = []
      this.listQuery.queryFrameworkType = 1
      this.onSearch()
    },
    //1.1进场请求 - 网点切换事件
    async selectCustomer(e) {
      this.listQuery.customerId = e.id
      this.listQuery.providerId = ''
      this.listQuery.engineerIds = []
      this.listQuery.queryFrameworkType = 2
      this.onSearch()
    },
    //1.2进场请求 - 查询按钮
    onSearch() {
      this.listQuery.pageNo = 1
      this.listQuery.providerId && this.getEngineerListWithProvider()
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
        engineerIds: [],
        beginTime: '',
        endTime: '',
        queryTimeType: 8, //默认是按完工时间
        status: null,
        customerIds: [],
        responseStatus: '',
        includeChildAll: true,
        signTypeList: '',
        providerMergeStatus: null,
        abnormalFilter: true,
        extStatus: ''
      }
      this.listQuery.providerId && this.getEngineerListWithProvider()
      this.queryList()
    },
    //1.4进场请求 - 查询巡检单列表
    queryList() {
      const params = { ...this.listQuery }
      this.tableLoading = true
      this.getOrderNotResponseStat()
      ApiInspection.inspectOrderPage(params)
        .then((res) => {
          this.tableLoading = false
          res.result.forEach((item) => {
            item.projectTypeName = `【${item.projectTypeName}】`
          })
          this.list = res.result
          this.listQuery.total = res.total
        })
        .catch((err) => {
          this.tableLoading = false
          err.errMsg && this.$message.error(err.errMsg)
        })
    },
    //1.5进场请求 - 查询超时未处理订单
    async getOrderNotResponseStat() {
      const res = await ApiOrder.getOrderNotResponseStat({ orderType: 3 })
      this.noResponseNum = res || 0
    },
    //1.5进场请求 - 查询工程师
    async getEngineerListWithProvider() {
      const { result } = await ApiCustomer.engineerListWithProvider({
        providerId: this.listQuery.providerId,
        includeChildAll: this.listQuery.includeChildAll
      })
      this.engineerList = result
      this.engineerList.forEach((v) => {
        v.label = v.name
        v.key = v.userNo
      })
    },
    ///*************** 2. 按钮事件 ***************
    //2.2按钮事件 - 点击新建工单
    tapNewOrder() {
      this.$router.push('/inspectionOrder/addInspectionOrder')
    },
    //2.3按钮事件 - 批量导出
    onExport() {
      const params = { ...this.listQuery }
      this.$refs.exportDialog.initColumns({
        url: '/api/drsp_elf/inspect/order/custom_export',
        name: '巡检单报表.xlsx',
        params: { ...params }
      })
    },
    //2.4按钮事件 - 点击工单去巡检单详情页
    tapOrderNo(row) {
      this.$perHistory.push({
        key: this.$pathKeys.InspectionOrderDetail,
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
    }
  }
}
</script>

<style scoped lang="scss">
.app-container {
  padding: 0;
  overflow: hidden;

  .page-content {
    position: relative;
    flex: 1;
    padding: 20px;
    box-sizing: border-box;
    height: calc(100vh - 110px);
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

  .page-content-noResponseNum {
    height: calc(100vh - 110px + 44px);
  }
}
</style>
