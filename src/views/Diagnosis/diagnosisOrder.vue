<template>
  <div class="app-container main-page contentSetting">
    <el-alert class="tip-alert" type="info" show-icon v-if="noResponseNum > 0" @close="noResponseNum = 0">
      <span>累计 {{ noResponseNum }} 条超时未响应，请及时处理</span>
      <el-button type="text" class="alert-link" @click="linkResponse">查看</el-button>
    </el-alert>
    <div style="display: flex">
      <OrgCustomerTree @selectOrg="selectOrg" @selectCustomer="selectCustomer"></OrgCustomerTree>
      <div class="page-content" :class="{ 'page-content-noResponseNum': noResponseNum <= 0 }">
        <PageTitle :title="`排查工单（${listQuery.total}）`">
          <el-button v-hasPermission="'addOrder'" size="small" type="primary" @click="tapNewOrder"
            >新建排查工单</el-button
          >
          <el-button v-hasPermission="'export'" size="small" type="primary" @click="onExport()">批量导出</el-button>
        </PageTitle>
        <!-- 2.9时间选择 -->
        <OrderTimePicker v-model="listQuery.timeRange" :options="filterTimes" @success="changeTime" />
        <!-- 2.9时间选择 -->
        <div class="table-box filter-line-form">
          <div class="filter-line-container">
            <el-form class="filter-line-form" size="small" style="padding-top: 10px">
              <FormInput v-model="listQuery.orderNo" placeholder="请输入排查单号"></FormInput>
              <FormInput v-model="listQuery.maintainName" placeholder="请输入项目名称"></FormInput>
              <FormInput v-model="listQuery.taskName" placeholder="请输入任务名称"></FormInput>
              <template v-if="isShowMoreSearch">
                <FormSelect
                  v-if="listQuery.providerId"
                  v-model="listQuery.engineerIds"
                  multiple
                  collapseTags
                  :options="engineerList"
                  placeholder="请选择工程师"
                />
                <FormSelect v-model="listQuery.status" :options="OrderStatusList" placeholder="请选择工单状态" />
                <FormSelect
                  v-model="listQuery.responseStatus"
                  :options="diagnosisStatusList"
                  placeholder="请选择响应状态"
                />
                <FormSelect placeholder="请选择签到方式" v-model="listQuery.signType" :options="signTypeList" />
              </template>
              <el-form-item>
                <el-button
                  @click="toggleShowMore()"
                  :icon="isShowMoreSearch ? 'el-icon-d-arrow-left' : 'el-icon-d-arrow-right'"
                ></el-button>
              </el-form-item>
              <el-form-item>
                <el-button type="primary" @click="onSearch()">查询</el-button>
                <el-button @click="resetList">重置</el-button>
              </el-form-item>
            </el-form>
            <div class="fec" style="padding-bottom: 10px">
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
                :order-status="diagnosisTaskStatusMap[row.taskStatus]"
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
  </div>
</template>

<script>
import OrderTimePicker from '@/components/OrderTimePicker'
import PageTitle from '@/components/pageTitle'
import OrgCustomerTree from '@/components/orgTree/orgCustomerTree'
import Pagination from '@/components/pagination/contentSettingStyle'
import ElfTable from '@/components/elfTable'
import { OrderStatus, OrderDueStatusList, OrderStatusList } from '@/config/enums'
import OrderTag from '@/views/Diagnosis/components/orderTag.vue'
import ApiInspection from '@/apis/inspection'
import ApiCustomer from '@/apis/customer'
import ApiOrder from '@/apis/order'
import { FormSelect, FormInput } from '@/components/form'
import {
  diagnosisOrderFormRules,
  diagnosisFilterTimes,
  diagnosisStatusList,
  signTypeList,
  diagnosisTaskStatusMap
} from './js/formdes.js'
import ExportDialog from '@/views/order/components/exportDialog.vue'

export default {
  name: 'diagnosisOrder',
  components: {
    OrgCustomerTree,
    PageTitle,
    OrderTag,
    Pagination,
    ElfTable,
    FormSelect,
    FormInput,
    ExportDialog,
    OrderTimePicker
  },
  data() {
    return {
      noResponseNum: 0,
      diagnosisStatusList,
      filterTimes: diagnosisFilterTimes,
      OrderStatusList,
      OrderStatus,
      OrderDueStatusList,
      list: [],
      tableRules: diagnosisOrderFormRules,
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
        source: 3
      },
      engineerList: [],
      isShowMoreSearch: false,
      signTypeList,
      diagnosisTaskStatusMap
    }
  },
  activated() {
    this.listQuery.providerId && this.queryList()
  },
  methods: {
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
        includeChildAll: this.listQuery.includeChildAll,
        signTypeList: ''
      }
      this.listQuery.providerId && this.getEngineerListWithProvider()
      this.queryList()
    },
    //1.4进场请求 - 查询排查单列表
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
      this.$perHistory.push({ key: this.$pathKeys.DiagnosisOrderCreate })
    },
    //2.3按钮事件 - 批量导出
    onExport() {
      const params = { ...this.listQuery }
      this.$refs.exportDialog.initColumns({
        url: '/api/drsp_elf/inspect/order/custom_export',
        name: '排查单报表.xlsx',
        params: { ...params }
      })
    },
    //2.4按钮事件 - 点击工单去排查单详情页
    tapOrderNo(row) {
      this.$perHistory.push({
        key: this.$pathKeys.DiagnosisOrderDetail,
        query: { orderNo: row.orderNo, childOrderId: row.childOrderId }
      })
    },
    //2.5 点击未响应工单
    linkResponse() {
      //待回复
      this.isShowMoreSearch = true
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
