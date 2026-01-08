<template>
  <!-- app-container main-page column-flex order-page contentSetting -->
  <div class="app-container main-page order-page contentSetting">
    <el-alert class="tip-alert" type="info" show-icon v-if="noResponseNum > 0" @close="noResponseNum = 0">
      <span>累计 {{ noResponseNum }} 条超时未响应，请及时处理</span>
      <el-button type="text" class="alert-link" @click="linkResponse">查看</el-button>
    </el-alert>
    <div style="display: flex">
      <OrgCustomerTree @selectOrg="selectOrg" :showTag="true" @selectCustomer="selectCustomer"></OrgCustomerTree>
      <div class="page-content" :class="{ 'page-content-noResponseNum': noResponseNum <= 0 }">
        <!-- 头部 -->
        <status-quick-search
          :title="`全部工单（${total}）`"
          :provider-merge-status.sync="listQuery.providerMergeStatus"
          :status.sync="listQuery.status"
          :status-list="statusList"
          :repair-status-filters="RepairStatusFilters"
          @success="queryList"
        >
          <template #actions>
            <el-button type="primary" size="small" @click="tapNewOrder" v-hasPermission="'createRepair'">
              新建工单
            </el-button>
            <el-button type="primary" size="small" @click="exportData" v-hasPermission="'batExportRepair'">
              批量导出
            </el-button>
          </template>
        </status-quick-search>
        <!-- 时间选择 -->
        <OrderTimePicker v-model="listQuery.timeRange" :options="filterList" @success="changeTime" />
        <!-- 时间选择 -->
        <!-- 快速筛选 -->
        <div class="fbe">
          <el-form class="filter-line-form" size="small">
            <FormInput placeholder="请输入工单号" v-model="listQuery.orderNo"></FormInput>
            <FormSelect
              v-if="listQuery.providerId"
              placeholder="请选择工程师"
              v-model="listQuery.engineerIds"
              :options="engineerList"
              multiple
            />
            <FormSelect
              @change="changeStatus"
              placeholder="请选择工单状态"
              v-model="listQuery.status"
              :options="RepairStatusFilters"
            />
            <FormSelect
              @change="changeExtStatus"
              placeholder="请选择修订状态"
              v-model="listQuery.extStatus"
              :options="reviseStatusList"
            />
            <el-form-item>
              <AdvancedFilter @click="toggleShowMore" />
            </el-form-item>
            <el-form-item>
              <el-button type="primary" @click="onSearch">查询</el-button>
              <el-button @click="resetList">重置</el-button>
            </el-form-item>
          </el-form>
          <div class="fec" style="margin-bottom: 20px; white-space: nowrap">
            <span style="padding-right: 10px">不含异常</span>
            <el-switch
              :disabled="tableLoading"
              style="padding-right: 10px"
              v-model="listQuery.abnormalFilter"
              @change="includeChildAllChange"
            />
            <span style="padding-right: 10px">包含辖内</span>
            <el-switch :disabled="tableLoading" v-model="listQuery.includeChildAll" @change="includeChildAllChange" />
          </div>
        </div>
        <!-- 快速筛选 -->
        <elf-table :column-rules="tableRules" :loading="tableLoading" bold-head :data="list" align="left" settingHeader>
          <template slot-scope="scope" slot="orderNo">
            <div style="height: 100%; width: 100%; cursor: pointer" @click="tapRow(scope.row)">
              <el-button type="text">{{ scope.cell }}</el-button>
            </div>
          </template>
          <template slot-scope="scope" slot="responseStatus">
            <p v-if="scope.cell === '超时'" style="color: red">超时</p>
            <p v-else-if="scope.cell === '正常'" style="color: green">正常</p>
            <p v-else>--</p>
          </template>
          <template slot-scope="{ row }" slot="statusDesc">
            <order-tag :order-status="OrderStatus[row.status]" size="small" />
          </template>
          <template slot-scope="{ row }" slot="priorityLevelDesc">
            <span v-if="row.priorityLevel === 'URGENT'" style="color: red">紧急</span>
            <span v-if="row.priorityLevel === 'HIGH'" style="color: #8400ff">重要</span>
            <span v-if="row.priorityLevel === 'NORMAL'" style="color: blue">一般</span>
          </template>
          <template slot-scope="scope" slot="overdue">
            <order-due-tag :overdue-days="scope.cell.overdueDays" :overdue-status="scope.cell.overdueStatus" />
          </template>
          <template slot-scope="scope" slot="sceneName">
            <span>{{ scope.row.sceneName || '--' }}</span>
          </template>
          <!-- 工单来源 -->
          <template slot-scope="{ cell }" slot="source">
            {{ originList.find((item) => item.prop === cell).label || '-' }}
          </template>
          <!-- 工程师 -->
          <template slot-scope="{ cell }" slot="engineerList">
            <span v-if="cell && cell.length">{{ cell.map((i) => i.name).join(',') }}</span
            ><span v-else>--</span>
          </template>
        </elf-table>
        <pagination
          :total="total"
          :pageNo.sync="listQuery.pageNo"
          :pageSize.sync="listQuery.pageSize"
          @pageChange="queryList"
          padding="20px 20px 0 20px"
        />
      </div>
    </div>
    <FilterDrawer :visible.sync="isShowMoreSearch" @confirm="onSearch" @reset="resetList">
      <el-form class="filter-line-form" size="small" style="padding-top: 10px" label-width="120px">
        <FormSelect title="工单来源" v-model="listQuery.source" :options="originList" />
        <FormInput title="报修人" v-model="listQuery.creatorName"></FormInput>
        <FormSelect
          title="服务场景"
          v-if="listQuery.providerId"
          v-model="listQuery.sceneId"
          :options="serviceSceneList"
          @change="chanserviceScene"
        />
        <!-- 服务场景 -->
        <FormSelect title="设备类型" v-model="listQuery.deviceNameId" :options="deviceList" @change="changeDevice" />
        <FormSelect title="故障类型" v-model="listQuery.faultTypeId" :options="deviceFaultList" />
        <FormInput title="设备名称" v-model="listQuery.deviceAliasName"></FormInput>
        <FormSelect title="工单优先级" v-model="listQuery.priorityLevel" :options="orderPriorityList" />
        <FormSelect title="是否收费" v-model="listQuery.settledNeed" :options="settledNeedList" />
        <FormSelect title="签到方式" v-model="listQuery.signTypeDesc" :options="signTypeList" />
        <FormSelect title="完工签到" v-model="listQuery.finishSignTypeDesc" :options="finishSignTypeList" />
        <FormSelect title="响应状态" v-model="listQuery.responseStatus" :options="responseStatusList" />
        <el-form-item label="维修车辆：">
          <el-select v-model="listQuery.repairCarNumber" placeholder="请选择维修车辆" filterable clearable>
            <el-option v-for="item in repairCarList" :key="item.key" :label="item.label" :value="item.key" />
          </el-select>
        </el-form-item>
      </el-form>
    </FilterDrawer>
    <!-- 导出弹窗 -->
    <ExportDialog :tableRules="tableRules" ref="exportDialog"></ExportDialog>
  </div>
</template>

<script>
import { carList } from '@/apis/asset'

import AdvancedFilter from '@/components/AdvancedFilter/AdvancedFilter.vue'
import FilterDrawer from '@/components/FilterDrawer/FilterDrawer.vue'
import ApiBaseInfo from '@/apis/baseInfo'
import { reviseStatusList } from '@/utils/enum'
import OrgCustomerTree from '@/components/orgTree/orgCustomerTree'
import OrderMenu from '../components/orderMenu'
import Pagination from '@/components/pagination/contentSettingStyle'
import ElfTable from '@/components/elfTable'
import { OrderStatus, OrderDueStatusList, RepairOrderStatusList } from '@/config/enums'
import OrderTag from '../components/orderTag'
import ApiRepair from '@/apis/repair'
import ApiOrder from '@/apis/order'
import OrderDueTag from '../components/orderDueTag'
import {
  repairTableRules,
  originList,
  repairFilterList,
  orderPriorityList,
  responseStatusList,
  settledNeedList,
  signTypeList
} from './formdes'
import ApiCustomer from '@/apis/customer'
import ExportDialog from '@/views/order/components/exportDialog.vue'
import PageTitle from '@/components/pageTitle'
import { FormSelect, FormInput } from '@/components/form'
import { CustomerOrderStatusList } from '@/config/enums'
import StatusQuickSearch from '@/views/order/repair/components/StatusQuickSearch.vue'
import OrderTimePicker from '@/components/OrderTimePicker'
export default {
  name: 'repairOrder',
  components: {
    OrgCustomerTree,
    OrderDueTag,
    OrderTag,
    Pagination,
    ElfTable,
    OrderMenu,
    ExportDialog,
    PageTitle,
    FormSelect,
    FormInput,
    StatusQuickSearch,
    OrderTimePicker,
    AdvancedFilter,
    FilterDrawer
  },
  data() {
    return {
      OrderStatus,
      reviseStatusList,
      responseStatusList,
      RepairStatusFilters: RepairOrderStatusList,
      OrderDueStatusList,
      originList,
      settledNeedList,
      signTypeList,
      finishSignTypeList: [
        { key: '现场完工', label: '现场完工' },
        { key: '异地完工', label: '异地完工' }
      ],
      list: [],
      tableRules: repairTableRules,
      tableLoading: false,
      total: 0,
      noResponseNum: 0,
      deviceFaultList: [],
      listQuery: {
        pageNo: 1,
        pageSize: 10,
        orderNo: '',
        projectName: '',
        queryTimeType: 6, //默认是按建单时间
        beginTime: '',
        endTime: '',
        status: '',
        overdue: '',
        engineerName: '',
        device: '',
        faultTypeId: '',
        source: '',
        deviceNameId: null,
        providerId: '',
        // providerIdsList: [],
        engineerIds: [],
        priorityLevel: '',
        responseStatus: '',
        includeChildAll: true,
        customers: [],
        abnormalFilter: true,
        providerMergeStatus: null,
        total: 0
      },
      serviceStationList: [],
      engineerList: [],
      deviceList: [],
      filterList: repairFilterList,
      orderPriorityList,
      isShowMoreSearch: false,
      CustomerOrderStatusList,
      chooseType: 2, // 1 本周 2 本月 3 本季度 4 本年,
      serviceSceneList: [], // 服务场景列表,
      statusList: [
        // 服务商工单聚合查询状态[TERMINATION:已终止 RESPONDING:响应中 IN_PROGRESS:服务中 READY_APPROVE:待审核 FINISH:完工]
        {
          label: '全部',
          key: null
        },

        {
          label: '响应中',
          key: 'RESPONDING'
        },
        {
          label: '服务中',
          key: 'IN_PROGRESS'
        },
        {
          label: '待审核',
          key: 'READY_APPROVE'
        },
        {
          label: '已完成',
          key: 'FINISH'
        },
        {
          label: '已终止',
          key: 'TERMINATION'
        }
      ], // 状态list
      repairCarList: [] // 维修车辆列表
    }
  },
  activated() {
    if (this.listQuery.providerId || this.listQuery.customerId) {
      // this.chooseDate(2)
      this.queryList()
    }
  },
  created() {
    this.queryRepairCarList()
    // this.chooseDate(2)
  },
  mounted() {
    // this.queryDeviceFaultList()
    this.queryServiceSceneList() // 获取服务场景列表
  },
  watch: {
    $route(to) {
      if (to.path == '/repairOrder/orderList/repairOrderList') {
        this.queryList()
      }
    }
    // 'listQuery.status': {
    //   handler(val) {
    //     if (val) {
    //       this.listQuery.providerMergeStatus = null
    //       this.queryList()
    //     }
    //   },
    //   deep: true
    // }
  },
  methods: {
    async queryRepairCarList() {
      const data = await carList({})
      this.repairCarList = data.map((item) => {
        return {
          label: item.licensePlateNum,
          key: item.licensePlateNum
        }
      })
    },
    // 改变修订状态
    changeExtStatus(val) {
      this.listQuery.extStatus = val
      this.onSearch()
    },
    // 改变工单状态
    changeStatus(val) {
      this.listQuery.providerMergeStatus = null
      this.onSearch()
    },
    changeTime(e) {
      this.listQuery = { ...this.listQuery, ...e }
      this.onSearch()
    },
    // // 工单状态快速筛选
    // changeMergeStatus(val) {
    //   this.$set(this.listQuery, 'providerMergeStatus', '')
    //   this.queryList()
    // },
    // 选择服务场景
    chanserviceScene() {
      this.listQuery.deviceTypeId = ''
      this.deviceList = []
      // this.formParams.faultTypeId = ''
      // this.deviceFaultList = []

      this.queryDeviceFaultList()
    },

    async selectOrg(e) {
      this.listQuery.providerId = e.id
      this.listQuery.customerId = ''
      this.listQuery.engineerIds = []
      this.listQuery.queryFrameworkType = 1
      this.onSearch()
    },
    //1.1进场请求 - 网点切换事件
    async selectCustomer(e) {
      this.listQuery.customerId = e.id
      this.listQuery.providerId = ''
      this.listQuery.engineerIds = [] // 切换网点结构 清空工程师
      this.listQuery.queryFrameworkType = 2
      this.onSearch()
    },
    //查询工程师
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
    // 获取服务场景list
    async queryServiceSceneList() {
      const res = await ApiBaseInfo.serviceSceneProviderListAPI()
      this.serviceSceneList = res
      this.serviceSceneList.forEach((v) => {
        v.key = v.id
        v.label = v.sceneName
      })
    },
    async getOrderNotResponseStat() {
      const res = await ApiOrder.getOrderNotResponseStat({ orderType: 1 })
      this.noResponseNum = res || 0
    },
    exportData() {
      this.$refs.exportDialog.initColumns({
        url: '/api/drsp_elf/repair/order/custom_export',
        name: '维修单报表.xlsx',
        params: { ...this.listQuery }
      })
    },
    clearTreeData() {
      this.$refs.orgStationRef.setCheckedKeys([])
      this.listQuery.customers = []
    },
    getTreeData(data) {
      for (let i = 0; i < data.length; i++) {
        if (data[i].children.length < 1) {
          // 最后一级没有数据将children变成undefined
          data[i].children = undefined
        } else {
          // children不为空时继续调用该方法
          this.getTreeData(data[i].children)
        }
      }
      return data
    },
    getServiceStation() {
      ApiCustomer.providerChildTree({})
        .then((res) => {
          this.serviceStationList = this.getTreeData(res.result)
        })
        .catch(() => {})
    },
    async queryDeviceFaultList() {
      try {
        if (!this.listQuery.sceneId) {
          return
        }
        const res = await ApiBaseInfo.serviceSceneContentListAPI({
          sceneId: this.listQuery.sceneId,
          type: 1 //查询类型，【1-设备类型，2-故障类型】
        })
        this.deviceList = res.map((item) => {
          return {
            label: item.name,
            key: item.id
          }
        })
      } catch (error) {
        error.errMsg && this.$message.error(error.errMsg)
      }
      // this.loading = true
      // ApiDevice.deviceFaultList({ type: 2 })
      //   .then((res) => {
      //     this.loading = false
      //     this.deviceList = res.result || []
      //     this.deviceList.forEach((v) => {
      //       v.key = v.id
      //       v.label = v.name
      //     })
      //   })
      //   .catch((err) => {
      //     this.loading = false
      //     err.errMsg && this.$message.error(err.errMsg)
      //   })
    },
    async changeDevice() {
      this.listQuery.faultTypeId = ''
      this.deviceFaultList = []
      try {
        if (!this.listQuery.sceneId) {
          return
        }
        const res = await ApiBaseInfo.serviceSceneContentListAPI({
          sceneId: this.listQuery.sceneId,
          pid: this.listQuery.deviceTypeId,
          type: 2 //查询类型，【1-设备类型，2-故障类型】
        })
        this.deviceFaultList = res.map((item) => {
          return {
            label: item.name,
            key: item.id
          }
        })
      } catch (error) {
        error.errMsg && this.$message.error(error.errMsg)
      }
      // this.listQuery.faultTypeId = ''
      // this.deviceFaultList = []
      // if (this.listQuery.deviceNameId) {
      //   ApiDevice.deviceFaultList({ type: 3, pid: this.listQuery.deviceNameId })
      //     .then((res) => {
      //       this.deviceFaultList = res.result
      //       this.deviceFaultList.forEach((v) => {
      //         v.key = v.id
      //         v.label = v.name
      //       })
      //     })
      //     .catch((err) => {
      //       err.errMsg && this.$message.error(err.errMsg)
      //     })
      // }
    },
    getEngineerList() {
      this.listQuery.engineerIds = []
      this.listQuery.providerIds = this.listQuery.providerIdsList.map((x) => {
        return x[x.length - 1]
      })
      if (!this.listQuery.providerIds || this.listQuery.providerIds.length == 0) {
        this.engineerList = []
        return
      }
      ApiCustomer.engineerListWithProvider({ providerIds: this.listQuery.providerIds })
        .then((res) => {
          this.engineerList = res.result
        })
        .catch(() => {})
    },
    //点击新建工单
    tapNewOrder() {
      this.$perHistory.push(this.$pathKeys.RepairCreate)
    },
    //点击未响应 工单
    linkResponse() {
      //待回复
      this.listQuery.responseStatus = 1
      this.onSearch()
    },
    includeChildAllChange() {
      this.listQuery.engineerIds = []
      this.onSearch()
    },
    onSearch() {
      this.listQuery.pageNo = 1
      if (this.listQuery.providerId) {
        this.getEngineerListWithProvider()
      }
      this.queryList()
    },
    resetList() {
      this.listQuery = {
        pageNo: 1,
        pageSize: 10,
        orderNo: '',
        projectName: '',
        queryTimeType: 6, //默认是按建单时间
        beginTime: '',
        endTime: '',
        status: '',
        overdue: '',
        engineerName: '',
        device: '',
        faultTypeId: '',
        source: '',
        deviceNameId: null,
        providerId: this.listQuery.providerId,
        customerId: this.listQuery.customerId,
        queryFrameworkType: this.listQuery.queryFrameworkType,
        // providerIdsList: [],
        engineerIds: [],
        priorityLevel: '',
        responseStatus: '',
        includeChildAll: this.listQuery.includeChildAll,
        customers: [],
        providerMergeStatus: null,
        creatorName: '', // 报修人
        deviceAliasName: '', // 设备别名
        abnormalFilter: true, // 不含异常
        signType: '',
        extStatus: '',
        repairCarId: ''
      }
      // this.chooseDate(2)
      this.getEngineerListWithProvider()
      this.queryList()
    },
    queryList() {
      if (this.listQuery && Array.isArray(this.listQuery.timeRange) && this.listQuery.timeRange.length > 0) {
        this.listQuery.beginTime = this.listQuery.timeRange[0]
        this.listQuery.endTime = this.listQuery.timeRange[1]
      } else {
        this.listQuery.beginTime = ''
        this.listQuery.endTime = ''
      }
      this.tableLoading = true
      this.getOrderNotResponseStat()
      const params = { ...this.listQuery }
      delete params.customers
      ApiRepair.orderList(params)
        .then((res) => {
          this.tableLoading = false
          this.list = res.result || []
          this.total = res.total || 0
        })
        .catch((err) => {
          this.tableLoading = false
          err.errMsg && this.$message.error(err.errMsg)
        })
    },
    tapRow(row) {
      this.$perHistory.push({ key: this.$pathKeys.RepairDetail, query: { orderNo: row.orderNo } })
    },
    toggleShowMore() {
      this.isShowMoreSearch = !this.isShowMoreSearch
    }
  }
}
</script>

<style scoped lang="scss">
.order-page {
  padding: 0;
  position: relative;
  flex-direction: row;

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

  .el-button--primary {
    vertical-align: top;
  }

  .page-content {
    padding: 20px;
    height: calc(100vh - 110px);
    overflow-y: auto;
    box-sizing: border-box;
    flex: 1;
    position: relative;
    padding-top: 0;

    .operation-line {
      padding: 10px 20px;
      border-bottom: 1px solid #ccc;
    }
  }

  .page-content-noResponseNum {
    height: calc(100vh - 110px + 44px);
  }
}

.el-form-item {
  margin-right: 10px;
}

.filterLineInput {
  width: 200px !important;
}

.page_title {
  display: flex;
  align-items: center;
  justify-content: space-between;
  box-sizing: border-box;
  padding: 20px 0;
  padding-bottom: 0;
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
.TimePicker {
  .left,
  .right {
    display: flex;
    // align-items: center;
  }
  .date_picker {
    margin: 0 24px;
  }
  white-space: nowrap;
  margin-top: 10px;
  //   height: 77px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  .choose_date {
    // width: 60px;

    min-width: 60px;
    height: 30px;
    background: #ffffff;
    border-radius: 4px;
    border: 1px solid #dfe3ea;
    font-weight: 400;
    font-size: 14px;
    color: #222222;
    line-height: 30px;
    text-align: center;
    cursor: pointer;
    padding: 0 16px;
    box-sizing: border-box;
  }
  .active_choosed {
    color: #207df5;
    border: 1px solid #207df5;
  }
  .Including_jurisdiction {
    // 文字不换行
    white-space: nowrap;

    font-family: PingFangSC, PingFang SC;
    font-weight: 400;
    font-size: 14px;
    color: #000000;
    line-height: 20px;
    text-align: left;
    font-style: normal;
    position: relative;
    top: 2px;
  }
}
</style>
