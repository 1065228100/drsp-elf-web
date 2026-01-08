<!-- 巡检服务-巡检工单 -->
<template>
  <div class="app-container main-page contentSetting">
    <div style="display: flex">
      <!-- 左侧树 -->
      <org-tree class="treeBox" ref="customerTree" @selectCustomer="selectCustomer" placeholder="请输入网点名称查询" />
      <!-- 左侧树 -->

      <div class="page-content" :class="{ 'page-content-noResponseNum': noResponseNum <= 0 }">
        <div class="table-box filter-line-form">
          <!-- 头部 -->
          <div class="page_title">
            <div class="rapid_screening">
              <h3>巡检任务</h3>
              <el-radio-group
                style="white-space: nowrap"
                v-model="listQuery.customerOrderMergeStatus"
                size="small"
                @input="changeMergeStatus"
              >
                <el-radio-button v-for="item in queryStatusList" :key="item.key" :label="item.key">{{
                  item.label
                }}</el-radio-button>
              </el-radio-group>
            </div>
            <el-button size="small" v-hasPermission="'batExport'" type="primary" @click="onExport()"
              >批量导出</el-button
            >
          </div>
          <!-- 高级筛选新样式 -->
          <div class="flex-space-between">
            <el-form :model="listQuery" ref="queryRef" :inline="true" size="small">
              <FormInput v-model="listQuery.orderNo" placeholder="请输入巡检单号"></FormInput>
              <el-form-item>
                <el-button type="primary" @click="onSearch()">查询</el-button>
                <el-button @click="resetList">重置</el-button>
              </el-form-item>
              <el-form-item>
                <AdvancedFilter @click="toggleShowMore" />
              </el-form-item>
            </el-form>
            <div class="fec" style="padding-bottom: 10px">
              <!-- <span style="padding-right: 10px">不含异常</span>
              <el-switch
                :disabled="tableLoading"
                style="padding-right: 10px"
                v-model="listQuery.abnormalFilter"
                @change="onSearch"
              /> -->
              <span style="padding-right: 10px">包含辖内</span>
              <el-switch :disabled="tableLoading" v-model="listQuery.includeChildAll" @change="onSearch()" />
            </div>
          </div>
          <!-- 高级筛选新样式 -->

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
            <template slot-scope="{ row }" slot="customerOrderStatusDesc">
              <order-tag
                :order-status="CustomerOrderStatus[row.customerOrderStatus]"
                :label="row.customerOrderStatusDesc"
                size="small"
              />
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
    <!-- 高级筛选组件 -->
    <FilterDrawer :visible.sync="isShowMoreSearch" @confirm="onSearch" @reset="resetList">
      <el-form class="filter-line-form" size="small" label-width="120px" style="width: 80%">
        <FormInput title="巡检单号" v-model="listQuery.orderNo" placeholder="请输入巡检单号"></FormInput>
        <FormInput title="项目名称" v-model="listQuery.maintainName" placeholder="请输入项目名称"></FormInput>
        <FormInput title="任务名称" v-model="listQuery.taskName" placeholder="请输入任务名称"></FormInput>
        <FormSelect
          title="工程师"
          v-if="listQuery.providerId"
          v-model="listQuery.engineerIds"
          multiple
          collapseTags
          :options="engineerList"
          placeholder="请选择工程师"
        />
        <FormSelect
          title="工单状态"
          v-model="listQuery.status"
          :options="OrderStatusList"
          @change="changeStatus"
          placeholder="请选择工单状态"
        />
        <!-- <FormSelect
          title="是否收费"
          placeholder="请选择是否收费"
          v-model="listQuery.settledNeed"
          :options="settledNeedList"
        /> -->
        <FormSelect
          title="响应状态"
          v-model="listQuery.responseStatus"
          :options="responseStatusList"
          placeholder="请选择响应状态"
        />
        <FormInput title="服务商" v-model="listQuery.tenantName" placeholder="请输入服务商" />
        <FormInput title="服务站点" v-model="listQuery.providerName" placeholder="请输入服务站点名称"></FormInput>
        <!-- <FormSelect
          title="签到方式"
          placeholder="请选择签到方式"
          v-model="listQuery.signType"
          :options="signTypeList"
        /> -->
        <FormSelect title="时间类型" v-model="listQuery.queryTimeType" :options="filterTimes" :clearable="false" />
        <el-form-item label="开始时间：">
          <el-date-picker
            style="width: 100%"
            v-model="listQuery.beginTime"
            value-format="yyyy-MM-dd"
            class="short-cell"
            type="date"
            placeholder="开始时间"
          />
        </el-form-item>
        <el-form-item label="结束时间：">
          <el-date-picker
            style="width: 100%"
            v-model="listQuery.endTime"
            value-format="yyyy-MM-dd"
            class="short-cell"
            type="date"
            placeholder="结束时间"
        /></el-form-item>
      </el-form>
    </FilterDrawer>
  </div>
</template>

<script>
import FilterDrawer from '@/components/FilterDrawer/FilterDrawer.vue'

import AdvancedFilter from '@/components/AdvancedFilter/AdvancedFilter.vue'

import PageTitle from '@/components/pageTitle'
// import OrgCustomerTree from '@/components/orgTree/orgCustomerTree'
import Pagination from '@/components/pagination/contentSettingStyle'
import ElfTable from '@/components/elfTable'
import { OrderDueStatusList, OrderStatusList, CustomerOrderStatus } from '@/config/enums'
import OrderTag from '@/views/inspectionOrder/components/orderTag.vue'
import ApiInspection from '@/apis/inspection'
import ApiCustomer from '@/apis/customer'
import ApiOrder from '@/apis/order'
import { FormSelect, FormInput } from '@/components/form'
import {
  inspectionFilterTimes,
  responseStatusList,
  settledNeedList,
  signTypeList
} from '@/views/inspectionOrder/inspectionOrder/formdes.js'
import { inspectionFormRules } from './components/formdes'
import { inspectionTaskStatusMap } from '@/views/inspectionOrder/inspectionTasks/formdes.js'
import ExportDialog from '@/views/order/components/exportDialog.vue'
import OrgTree from '@/views/dataCockpit/components/OrgTree.vue'

export default {
  name: 'inspectionWorkOrder',
  components: {
    // OrgCustomerTree,
    PageTitle,
    OrderTag,
    Pagination,
    ElfTable,
    FormSelect,
    FormInput,
    ExportDialog,
    OrgTree,
    AdvancedFilter,
    FilterDrawer
  },
  data() {
    return {
      noResponseNum: 0,
      responseStatusList,
      filterTimes: inspectionFilterTimes,
      OrderStatusList,
      CustomerOrderStatus,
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
        customerOrderMergeStatus: null
      },
      engineerList: [],
      isShowMoreSearch: false,
      settledNeedList,
      signTypeList,
      inspectionTaskStatusMap,
      queryStatusList: [
        {
          label: '全部',
          key: null
        },

        {
          label: '服务中',
          key: 'IN_PROGRESS'
        },
        {
          label: '待验收',
          key: 'READY_COMMENT'
        },
        {
          label: '已完成',
          key: 'FINISH'
        }
      ] // 状态list
    }
  },
  watch: {
    $route(to, from) {
      if (to.path == '/repairOrder/orderList/inspectionOrderList') {
        this.queryList()
      }
    }
  },
  activated() {
    this.listQuery.providerId && this.queryList()
  },
  methods: {
    changeStatus() {
      this.$set(this.listQuery, 'customerOrderMergeStatus', null)
    },
    changeMergeStatus(val) {
      this.$set(this.listQuery, 'status', '')
      this.$set(this.listQuery, 'customerOrderMergeStatus', val)
      this.onSearch()
    },
    ///*************** 1. 进场请求 ***************
    //1.1进场请求 - 机构切换事件
    // async selectOrg(e) {
    //   this.listQuery.customerId = ''
    //   this.listQuery.providerId = e.id
    //   this.listQuery.engineerIds = []
    //   this.listQuery.queryFrameworkType = 1
    //   this.onSearch()
    // },
    //1.1进场请求 - 网点切换事件
    async selectCustomer(e) {
      this.listQuery.customerId = e.orgId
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
        signTypeList: '',
        customerOrderMergeStatus: null,
        queryFrameworkType: 2,
        tenantName: '',
        providerName: ''
      }
      this.listQuery.providerId && this.getEngineerListWithProvider()
      this.queryList()
    },
    //1.4进场请求 - 查询巡检单列表
    queryList() {
      const params = { ...this.listQuery }
      this.tableLoading = true
      // this.getOrderNotResponseStat()
      ApiInspection.inspectOrderPage({ ...params, customerQueryFlag: true })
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
    // async getOrderNotResponseStat() {
    //   const res = await ApiOrder.getOrderNotResponseStat({ orderType: 3 })
    //   this.noResponseNum = res || 0
    // },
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
    // tapNewOrder() {
    //   this.$router.push('/inspectionOrder/addInspectionOrder')
    // },
    //2.3按钮事件 - 批量导出
    onExport() {
      const params = { ...this.listQuery }
      this.$refs.exportDialog.initColumns({
        url: '/api/drsp_elf/inspect/order/custom_export',
        name: '巡检单报表.xlsx',
        params: { ...params, customerQueryFlag: true }
      })
    },
    //2.4按钮事件 - 点击工单去巡检单详情页
    tapOrderNo(row) {
      this.$perHistory.push({
        key: this.$pathKeys.InspectionWorkOrderDetail,
        query: { orderNo: row.orderNo, childOrderId: row.childOrderId }
      })
    },
    //2.5 点击未响应工单
    // linkResponse() {
    //   //待回复
    //   this.isShowMoreSearch = true
    //   this.listQuery.responseStatus = 1
    //   this.onSearch()
    // },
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
.page_title {
  display: flex;
  align-items: center;
  justify-content: space-between;
  box-sizing: border-box;
  padding-bottom: 0;
  margin-bottom: 20px;
  .rapid_screening {
    display: flex;
    align-items: center;
    h3 {
      font-weight: bold;
      font-size: 16px;
      font-family: PingFangSC-Medium;
      color: rgba(0, 0, 0, 0.9);
      line-height: 32px;
      display: inline-block;
      margin-right: 20px;
      //   不换行
      white-space: nowrap;
    }
  }
}
</style>
