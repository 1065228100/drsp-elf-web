<template>
  <div class="container-cont">
    <PageTitle :title="`维修工单（${orderNum}）`" style="padding-top: 16px">
      <el-button v-if="isCreator" type="primary" @click="tapNewOrder" v-hasPermission="'create'">新建工单</el-button>
    </PageTitle>
    <div class="page-content">
      <div class="fbe">
        <el-form class="filter-line-form" size="small">
          <FormInput v-model="listQuery.orderNo" placeholder="请输入维修单号" />
          <FormSelect placeholder="请选择工单来源" v-model="listQuery.source" :options="SourceList"></FormSelect>
          <FormInput :disabled="contactDisabled" v-model="listQuery.contact" placeholder="请输入报修人" />
          <FilterDrawer :visible.sync="isShowMoreSearch" @confirm="searchData" @reset="onReset">
            <div class="flex-center">
              <div class="text">设备名称：</div>
              <FormInput style="width: 240px" v-model="listQuery.deviceAliasName" placeholder="请输入设备名称" />
            </div>
            <div class="flex-center">
              <div class="text">设备类型：</div>
              <FormSelect
                style="width: 240px"
                placeholder="请选择设备类型"
                v-model="listQuery.deviceTypeId"
                :options="deviceList"
                @change="changeDevice"
              />
            </div>
            <div class="flex-center">
              <div class="text">故障类型：</div>
              <FormSelect
                style="width: 240px"
                placeholder="请选择故障类型"
                v-model="listQuery.faultTypeId"
                :options="deviceFaultList"
              />
            </div>
            <div class="flex-center">
              <div class="text">工单优先级：</div>
              <FormSelect
                style="width: 240px"
                placeholder="请选择工单优先级"
                v-model="listQuery.priorityLevel"
                :options="orderPriorityList"
              />
            </div>
            <div class="flex-center" v-if="!isReadyConfirm">
              <div class="text">工单状态：</div>
              <FormSelect
                style="width: 240px"
                placeholder="请选择工单状态"
                v-model="listQuery.customerOrderStatus"
                :options="CustomerOrderStatusList"
              />
            </div>
            <div class="flex-center">
              <div class="text">服务商：</div>
              <FormInput style="width: 240px" v-model="listQuery.tenantName" placeholder="请输入服务商" />
            </div>
            <div class="flex-center">
              <div class="text">服务站点名称：</div>
              <FormInput style="width: 240px" v-model="listQuery.providerName" placeholder="请输入服务站点名称" />
            </div>
            <div class="flex-center" v-if="!isReadyConfirm">
              <div class="text">时间类型：</div>
              <FormSelect
                style="width: 240px"
                placeholder="请选择时间类型"
                v-model="listQuery.queryTimeType"
                :clearable="false"
                :options="filterList"
              />
            </div>
            <div class="flex-center">
              <div class="text">时间：</div>
              <el-form-item>
                <div class="flex-container">
                  <div class="time-value">
                    <el-date-picker
                      size="small"
                      style="width: 240px"
                      v-model="listQuery.timeRange"
                      type="daterange"
                      align="right"
                      unlink-panels
                      range-separator="～"
                      start-placeholder="开始时间"
                      end-placeholder="结束时间"
                      value-format="yyyy-MM-dd"
                    />
                  </div>
                </div>
              </el-form-item>
            </div>
          </FilterDrawer>
          <el-form-item>
            <AdvancedFilter @click="toggleShowMore" />
          </el-form-item>
          <el-form-item>
            <el-button type="primary" @click="searchData">查询</el-button>
            <el-button @click="resetData">重置</el-button>
          </el-form-item>
        </el-form>
        <div class="fec" style="margin-bottom: 20px; white-space: nowrap">
          <span style="margin-right: 10px">包含辖内</span>
          <el-switch
            @change="queryList"
            v-model="listQuery.includeChildAll"
            :active-value="true"
            :inactive-value="false"
          />
        </div>
      </div>
      <div class="tableContainer">
        <elf-table
          :column-rules="filteredTableRuled"
          :loading="tableLoading"
          bold-head
          :data="list"
          align="left"
          settingHeader
        >
          <template slot-scope="scope" slot="orderNo">
            <div style="height: 100%; width: 100%; cursor: pointer" @click="tapRow(scope.row)">
              <el-button type="text">{{ scope.cell }}</el-button>
            </div>
          </template>
          <template slot-scope="scope" slot="source">
            <span>{{ getSourceName(scope.row.source) }}</span>
          </template>
          <template slot-scope="scope" slot="sceneName">
            <span>{{ scope.row.sceneName || '--' }}</span>
          </template>
          <!-- 报修人 -->
          <template slot-scope="scope" slot="creatorName"> {{ scope.row.creatorName || '--' }}</template>
          <!-- 联系人 -->
          <template slot-scope="scope" slot="contact"> {{ scope.row.contact || '--' }}</template>
          <template slot-scope="{ row }" slot="customerOrderStatus">
            <order-tag :order-status="CustomerOrderStatus[row.customerOrderStatus]" size="small" />
          </template>
          <template slot-scope="{ row }" slot="priorityLevelDesc">
            <span v-if="row.priorityLevel === 'URGENT'" style="color: red">紧急</span>
            <span v-if="row.priorityLevel === 'HIGH'" style="color: #8400ff">重要</span>
            <span v-if="row.priorityLevel === 'NORMAL'" style="color: blue">一般</span>
          </template>
        </elf-table>
      </div>
      <page
        @pageChange="pageChange"
        @pageSizeChange="pageSizeChange"
        :currentPage="listQuery.pageNo"
        :pageSize="listQuery.pageSize"
        :totalSize="total"
        :pageSizes="[10, 20, 30, 40, 50, 100]"
      ></page>
    </div>
  </div>
</template>

<script>
import { FormInput, FormSelect } from '@/components/form'
import OrderMenu from './orderMenu'
import Pagination from '@/components/pagination/contentSettingStyle'
import ElfTable from '@/components/elfTable'
import { CustomerOrderStatus, CustomerOrderStatusList } from '@/config/enums'
import OrderTag from './orderTag'
import ApiCustomerOrder from '@/apis/customerOrder'
import ApiDevice from '@/apis/device'
import { repairTableRules, originList, repairFilterList, orderPriorityList, SourceList } from './formdes'
import ApiCustomer from '@/apis/customer'
import ExportDialog from '@/views/order/components/exportDialog.vue'
import PageTitle from '@/components/pageTitle'
import AdvancedFilter from '@/components/AdvancedFilter/AdvancedFilter.vue'
import FilterDrawer from '@/components/FilterDrawer/FilterDrawer.vue'

export default {
  name: 'operationRepairOrderList',
  components: {
    FilterDrawer,
    OrderTag,
    Pagination,
    ElfTable,
    OrderMenu,
    ExportDialog,
    PageTitle,
    FormInput,
    FormSelect,
    AdvancedFilter
  },
  props: ['isReadyConfirm', 'isCreator'],
  data() {
    return {
      CustomerOrderStatus,
      CustomerOrderStatusList,
      originList,
      list: [],
      tableRules: repairTableRules,
      tableLoading: false,
      total: 0,
      deviceFaultList: [],
      listQuery: {
        pageNo: 1,
        pageSize: 10,
        creator: '',
        deviceAliasName: '',
        faultTypeId: '',
        priorityLevel: null,
        status: null,
        orderNo: '',
        queryTimeType: 6,
        source: '',
        deviceTypeId: null,
        orgId: null,
        includeChildAll: true,
        ignoreProvider: true,
        tenantName: '',
        providerName: '',
        timeRange: [],
        contact: ''
      },
      serviceStationList: [],
      engineerList: [],
      deviceList: [],
      orgStations: [],
      filterList: repairFilterList,
      orderPriorityList,
      SourceList,
      isShowMoreSearch: false,
      includeArea: false,
      orderNum: 0
    }
  },
  mounted() {
    this.getServiceStation()
    this.queryDeviceFaultList()
    this.initTreeData()
  },
  computed: {
    filteredTableRuled() {
      if (this.isReadyConfirm) {
        let filterList = ['acceptedTimeDesc', 'finishTimeDesc']
        return this.tableRules.filter((x) => {
          return !filterList.includes(x.prop)
        })
      }
      return this.tableRules
    },
    //报修人筛选是否禁用
    contactDisabled() {
      if (this.listQuery.source === 1) {
        this.listQuery.contact = ''
      }
      return this.listQuery.source === 1
    }
  },
  methods: {
    getSourceName(key) {
      const source = this.SourceList.find((item) => item.key === key)
      return source ? source.label : '--'
    },
    /**
     * 点击重置清空
     */
    onReset() {
      this.listQuery.deviceAliasName = ''
      this.listQuery.deviceTypeId = ''
      this.listQuery.faultTypeId = ''
      this.listQuery.priorityLevel = ''
      this.listQuery.customerOrderStatus = ''
      this.listQuery.tenantName = ''
      this.listQuery.providerName = ''
      this.listQuery.queryTimeType = 6
      this.listQuery.timeRange = []
    },
    searchData() {
      this.listQuery.pageNo = 1
      this.queryList()
    },
    resetData() {
      this.listQuery.deviceAliasName = ''
      this.listQuery.faultTypeId = ''
      this.listQuery.priorityLevel = null
      this.listQuery.customerOrderStatus = null
      this.listQuery.orderNo = ''
      this.listQuery.queryTimeType = 6
      this.listQuery.source = ''
      this.listQuery.deviceTypeId = null
      this.listQuery.tenantName = ''
      this.listQuery.providerName = ''
      this.listQuery.contact = ''
      this.listQuery.timeRange = []
      this.searchData()
    },
    toggleShowMore() {
      this.isShowMoreSearch = !this.isShowMoreSearch
    },
    clearTreeData() {
      this.$refs.orgStationRef.setCheckedKeys([])
    },
    initTreeData() {
      ApiCustomer.customerTree({ source: 'all' })
        .then((res) => {
          this.orgStations = res.result
        })
        .catch((err) => {
          err.errMsg && this.$message.error(err.errMsg)
        })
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
    queryDeviceFaultList() {
      this.loading = true
      ApiDevice.deviceFaultList({ type: 2 })
        .then((res) => {
          this.loading = false
          const deviceList = res.result || []
          deviceList.forEach((v) => {
            v.key = v.id
            v.label = v.name
          })
          this.deviceList = deviceList
        })
        .catch((err) => {
          this.loading = false
          err.errMsg && this.$message.error(err.errMsg)
        })
    },
    changeDevice() {
      this.listQuery.faultTypeId = ''
      this.deviceFaultList = []
      if (this.listQuery.deviceTypeId) {
        ApiDevice.deviceFaultList({ type: 3, pid: this.listQuery.deviceTypeId })
          .then((res) => {
            const deviceFaultList = res.result || []
            deviceFaultList.forEach((v) => {
              v.key = v.id
              v.label = v.name
            })
            this.deviceFaultList = deviceFaultList
          })
          .catch((err) => {
            err.errMsg && this.$message.error(err.errMsg)
          })
      }
    },
    //点击新建工单
    tapNewOrder() {
      this.$router.push('/repairOrder/operationRepairCreate')
    },
    reQueryList() {
      this.listQuery.pageNo = 1
      this.queryList()
    },
    queryList() {
      this.tableLoading = true
      const hasSource =
        this.listQuery.source !== null && this.listQuery.source !== '' && this.listQuery.source !== undefined
      const source = hasSource ? this.listQuery.source : '' // 修改source传参格式
      const queryTimeType = this.isReadyConfirm ? '6' : this.listQuery.queryTimeType
      const customerOrderStatus = this.isReadyConfirm ? 'READY_CONFIRM' : this.listQuery.customerOrderStatus
      const param = { ...this.listQuery, source, queryTimeType, customerOrderStatus }
      if (this.isReadyConfirm) {
        param.todoTaskQuery = true
      }
      if (this.listQuery.timeRange && this.listQuery.timeRange.length > 1) {
        param.startTime = this.listQuery.timeRange[0]
        param.endTime = this.listQuery.timeRange[1]
      }

      ApiCustomerOrder.customerOrderRepairPage({ ...param })
        .then((res) => {
          this.tableLoading = false
          this.list = res.result || []
          this.total = res.total || 0
          this.orderNum = res.total || 0
        })
        .catch((err) => {
          this.tableLoading = false
          err.errMsg && this.$message.error(err.errMsg)
        })
    },
    tapRow(row) {
      let path = this.isReadyConfirm ? '/repairOrder/toDoOrderDetail' : '/repairOrder/operationRepairOrderDetail'
      this.$router.push({ path: path, query: { orderNo: row.orderNo } })
    },
    // 分页——当前页数变换
    pageChange(page) {
      this.listQuery.pageNo = page
      this.queryList()
    },
    pageSizeChange(page) {
      this.listQuery.pageNo = 1
      this.listQuery.pageSize = page
      this.queryList()
    }
  }
}
</script>

<style scoped lang="scss">
.order-page {
  padding: 0;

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

  .el-button--primary {
    vertical-align: top;
  }
}

.el-form-item {
  margin-right: 10px;
}

.querySubDiv {
  text-align: right;
  padding: 0 10px 10px 0;
}

.tableContainer {
  padding: 0;
}

.container-cont {
  padding: 0 20px 20px;
}

.filterLineInput {
  width: 200px !important;
}

.text {
  transform: translateY(-5px);
  min-width: 100px;
  text-align: right;
}
</style>
