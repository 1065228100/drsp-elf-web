<template>
  <div class="app-container main-page service-station-page contentSetting">
    <OrgTree ref="orgTree" @selectOrg="selectOrg" placeholder="机构名称"></OrgTree>

    <!-- <tablePage ref="tablePage" :isReadyConfirm="isReadyConfirm" :isCreator="isCreator" /> -->

    <div class="page-content">
      <repair-order-filter ref="repairFilter" @queryList="queryList">
        <!-- <el-button type="primary" size="small" @click="exportFn">新建工单</el-button> -->
        <el-button type="primary" size="small" @click="exportFn" v-hasPermission="'export'">工单导出</el-button>
        <el-button type="primary" size="small" @click="tapNewOrder" v-hasPermission="'create'">新建工单</el-button>
      </repair-order-filter>
      <!-- <div class="page_title">
        <div class="rapid_screening">
          <h3>维修工单（{{ orderNum }}）</h3>
          <el-radio-group v-model="listQuery.radio" size="small" @input="queryList">
            <el-radio-button label="">全部</el-radio-button>
            <el-radio-button label="1">确认中</el-radio-button>
            <el-radio-button label="2">处理中</el-radio-button>
            <el-radio-button label="3">待验收</el-radio-button>
            <el-radio-button label="4">已完成</el-radio-button>
          </el-radio-group>

          <el-radio-group style="margin-left: 10px" v-model="listQuery.radio" size="small" @input="queryList">
            <el-radio-button label="0">自定义</el-radio-button>
          </el-radio-group>
        </div>
        <el-button type="primary" size="small" @click="exportFn">工单导出</el-button>
      </div>
      <div class="filter-line-container">
        <el-form class="filter-line-form" size="small">
          <FormInput v-model="listQuery.orderNo" placeholder="请输入维修单号" />
          <FormSelect placeholder="请选择工单来源" v-model="listQuery.source" :options="SourceList"> </FormSelect>
          <FormInput :disabled="contactDisabled" v-model="listQuery.contact" placeholder="请输入报修人" />
          <template v-if="isShowMoreSearch">
            <FormInput v-model="listQuery.deviceAliasName" placeholder="请输入设备名称" />
            <FormSelect
              placeholder="请选择设备类型"
              v-model="listQuery.deviceTypeId"
              :options="deviceList"
              @change="changeDevice"
            />
            <FormSelect placeholder="请选择故障类型" v-model="listQuery.faultTypeId" :options="deviceFaultList" />
            <FormSelect placeholder="请选择工单优先级" v-model="listQuery.priorityLevel" :options="orderPriorityList" />
            <FormSelect
              v-if="!isReadyConfirm"
              placeholder="请选择工单状态"
              v-model="listQuery.customerOrderStatus"
              :options="CustomerOrderStatusList"
            />
            <FormInput v-model="listQuery.tenantName" placeholder="请输入服务商" />
            <FormInput v-model="listQuery.providerName" placeholder="请输入服务站点名称" />
            <FormSelect
              v-if="!isReadyConfirm"
              placeholder="请选择工单状态"
              v-model="listQuery.queryTimeType"
              :clearable="false"
              :options="filterList"
            />
            <el-form-item>
              <div class="flex-container">
                <div class="time-value">
                  <el-date-picker
                    size="small"
                    style="width: 300px"
                    v-model="listQuery.timeRange"
                    type="daterange"
                    align="right"
                    unlink-panels
                    range-separator="～"
                    start-placeholder="开始时间"
                    end-placeholder="结束时间"
                    value-format="yyyy-MM-dd"
                  ></el-date-picker>
                </div>
              </div>
            </el-form-item>
          </template>

          <el-form-item>
            <el-button
              @click="toggleShowMore()"
              :icon="isShowMoreSearch ? 'el-icon-d-arrow-left' : 'el-icon-d-arrow-right'"
            ></el-button>
          </el-form-item>
          <el-form-item>
            <el-button type="primary" @click="searchData">查询</el-button>
            <el-button @click="resetData">重置</el-button>
          </el-form-item>
        </el-form>
        <div class="querySubDiv">
          <span style="padding-right: 10px">不含异常</span>
          <el-switch
            :disabled="tableLoading"
            style="padding-right: 10px"
            v-model="listQuery.abnormalFilter"
            @change="queryList"
          />
          <span style="margin-right: 10px">包含辖内</span>
          <el-switch
            @change="queryList"
            v-model="listQuery.includeChildAll"
            :active-value="true"
            :inactive-value="false"
          />
        </div>
      </div> -->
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
          <template slot-scope="scope" slot="sourceDesc">
            <span>{{ getSourceName(scope.row.source) }}</span>
          </template>
          <template slot-scope="scope" slot="sceneName">
            <span>{{ scope.row.sceneName || '--' }}</span>
          </template>
          <!-- 报修人 -->
          <template slot-scope="scope" slot="creatorName"> {{ scope.row.creatorName || '--' }} </template>
          <!-- 联系人 -->
          <template slot-scope="scope" slot="contact"> {{ scope.row.contact || '--' }} </template>
          <template slot-scope="{ row }" slot="customerOrderStatusDesc">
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
    <!-- 导出弹窗 -->
    <ExportDialog :tableRules="filteredTableRuled" ref="exportDialog"></ExportDialog>
  </div>
</template>

<script>
import OrgTree from '@/components/orgTree/childTreeIndex'
import tablePage from '../components/tablePage'
import ApiUser from '@/apis/user'
/****
 * 2.8.1
 */
import { FormInput, FormSelect } from '@/components/form'
import OrderMenu from '../components/orderMenu'
import Pagination from '@/components/pagination/contentSettingStyle'
import ElfTable from '@/components/elfTable'
import { OrderStatus, CustomerOrderStatus, CustomerOrderStatusList } from '@/config/enums'
import OrderTag from '../components/orderTag'

import ApiCustomerOrder from '@/apis/customerOrder'
import ApiDevice from '@/apis/device'

import downLoadFile from '@/utils/downLoadFile'
import { repairTableRules, originList, repairFilterList, orderPriorityList, SourceList } from '../components/formdes'
import ApiCustomer from '@/apis/customer'
import ExportDialog from '@/views/order/components/exportDialog.vue'
import PageTitle from '@/components/pageTitle'
import RepairOrderFilter from '../components/RepairOrderFilter.vue'
export default {
  name: 'operationRepairOrder',
  components: {
    OrgTree,
    tablePage,
    OrderTag,
    Pagination,
    ElfTable,
    OrderMenu,
    ExportDialog,
    PageTitle,
    FormInput,
    FormSelect,
    RepairOrderFilter
  },
  data() {
    return {
      isCollapse: false,
      // 2.8.1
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
        abnormalFilter: true,
        ignoreProvider: true,
        tenantName: '',
        providerName: '',
        timeRange: [],
        contact: '',
        customerOrderMergeStatus: '', //客户工单聚合查询状态[确认中:IN_CONFIRM 处理中:IN_HANDLE 待验收:READY_COMMENT 已完成:FINISH]
        sceneId: '' // 服务场景id
      },
      serviceStationList: [],
      engineerList: [],
      deviceList: [],
      orgStations: [],
      filterList: repairFilterList,
      orderPriorityList,
      SourceList
      // isShowMoreSearch: false

      // orderNum: 0
    }
  },
  props: ['isReadyConfirm', 'isCreator'],
  activated() {
    if (this.listQuery.customerId) {
      this.queryList()
    }
  },
  mounted() {
    // this.getServiceStation()
    // this.queryDeviceFaultList()
    // this.initTreeData()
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
    async exportFn() {
      try {
        //我的工单
        if (this.isCreator && !this.listQuery.creator) {
          const res = await ApiUser.userInfo()
          this.userInfo = res
          this.listQuery.creator = res.userId
        }
        // const hasSource =
        //   this.listQuery.source !== null && this.listQuery.source !== '' && this.listQuery.source !== undefined
        // const source = hasSource ? [this.listQuery.source] : []
        const queryTimeType = this.isReadyConfirm ? '6' : this.listQuery.queryTimeType
        const customerOrderStatus = this.isReadyConfirm ? 'READY_CONFIRM' : this.listQuery.customerOrderStatus
        const param = { ...this.listQuery, queryTimeType, customerOrderStatus }
        if (this.isReadyConfirm) param.todoTaskQuery = true
        if (this.listQuery.timeRange && this.listQuery.timeRange.length > 1) {
          param.startTime = this.listQuery.timeRange[0]
          param.endTime = this.listQuery.timeRange[1]
        }
        // downLoadFile('/api/drsp_elf/customer/order/repair/custom_export', '维修工单.xlsx', 'POST', param)
        this.$refs.exportDialog.initColumns({
          url: '/api/drsp_elf/customer/order/repair/custom_export',
          name: '维修单报表.xlsx',
          params: { ...param }
        })
      } catch (error) {
        console.log(error)
      }
    },
    async selectOrg(node) {
      this.listQuery.customerId = node.id
      // if (this.isCreator && !this.listQuery.creator) {
      //   const res = await ApiUser.userInfo()
      //   this.userInfo = res
      //   this.listQuery.creator = res.userId
      // }
      this.queryList()
    },
    // changeCollapse() {
    //   this.isCollapse = true
    // },
    // changeCollapseToFalse() {
    //   this.$refs.orgStations.isCollapse = false
    //   this.isCollapse = false
    // },
    // 2.8.1
    getSourceName(key) {
      const source = this.SourceList.find((item) => item.key === key)
      return source ? source.label : '--'
    },
    // setInitDate() {
    //   const endDate = new Date()
    //   const startDate = new Date()
    //   startDate.setMonth(startDate.getMonth() - 1)
    //   this.listQuery.timeRange = [startDate, endDate]
    // },
    // searchData() {
    //   this.listQuery.pageNo = 1
    //   this.queryList()
    // },
    // resetData() {
    //   this.listQuery.deviceAliasName = ''
    //   this.listQuery.faultTypeId = ''
    //   this.listQuery.priorityLevel = null
    //   this.listQuery.customerOrderStatus = null
    //   this.listQuery.orderNo = ''
    //   this.listQuery.queryTimeType = 6
    //   this.listQuery.source = ''
    //   this.listQuery.deviceTypeId = null
    //   this.listQuery.tenantName = ''
    //   this.listQuery.providerName = ''
    //   this.listQuery.contact = ''
    //   this.listQuery.timeRange = []
    //   this.searchData()
    // },
    // toggleShowMore() {
    //   this.isShowMoreSearch = !this.isShowMoreSearch
    // },
    // clearTreeData() {
    //   this.$refs.orgStationRef.setCheckedKeys([])
    // },
    // initTreeData() {
    //   ApiCustomer.customerTree({ source: 'all' })
    //     .then((res) => {
    //       this.orgStations = res.result
    //     })
    //     .catch((err) => {
    //       err.errMsg && this.$message.error(err.errMsg)
    //     })
    // },
    // getTreeData(data) {
    //   for (let i = 0; i < data.length; i++) {
    //     if (data[i].children.length < 1) {
    //       // 最后一级没有数据将children变成undefined
    //       data[i].children = undefined
    //     } else {
    //       // children不为空时继续调用该方法
    //       this.getTreeData(data[i].children)
    //     }
    //   }
    //   return data
    // },
    // getServiceStation() {
    //   ApiCustomer.providerChildTree({})
    //     .then((res) => {
    //       this.serviceStationList = this.getTreeData(res.result)
    //     })
    //     .catch((err) => {})
    // },
    // queryDeviceFaultList() {
    //   this.loading = true
    //   ApiDevice.deviceFaultList({ type: 2 })
    //     .then((res) => {
    //       this.loading = false
    //       const deviceList = res.result || []
    //       deviceList.forEach((v) => {
    //         v.key = v.id
    //         v.label = v.name
    //       })
    //       this.deviceList = deviceList
    //     })
    //     .catch((err) => {
    //       this.loading = false
    //       err.errMsg && this.$message.error(err.errMsg)
    //     })
    // },
    // changeDevice() {
    //   this.listQuery.faultTypeId = ''
    //   this.deviceFaultList = []
    //   if (this.listQuery.deviceTypeId) {
    //     ApiDevice.deviceFaultList({ type: 3, pid: this.listQuery.deviceTypeId })
    //       .then((res) => {
    //         const deviceFaultList = res.result || []
    //         deviceFaultList.forEach((v) => {
    //           v.key = v.id
    //           v.label = v.name
    //         })
    //         this.deviceFaultList = deviceFaultList
    //       })
    //       .catch((err) => {
    //         err.errMsg && this.$message.error(err.errMsg)
    //       })
    //   }
    // },
    //点击新建工单
    tapNewOrder() {
      this.$router.push('/repairOrder/operationRepairCreate')
    },
    // reQueryList() {
    //   this.listQuery.pageNo = 1
    //   this.queryList()
    // },
    async queryList(query) {
      if (query) {
        this.listQuery = { ...this.listQuery, ...query }
      }
      //我的工单
      if (this.isCreator && !this.listQuery.creator) {
        const res = await ApiUser.userInfo()
        this.userInfo = res
        this.listQuery.creator = res.userId
      }
      this.tableLoading = true
      const hasSource =
        this.listQuery.source !== null && this.listQuery.source !== '' && this.listQuery.source !== undefined
      const source = hasSource ? this.listQuery.source : '' //修改source传参格式
      const queryTimeType = this.isReadyConfirm ? '6' : this.listQuery.queryTimeType
      const customerOrderStatus = this.isReadyConfirm ? 'READY_CONFIRM' : this.listQuery.customerOrderStatus
      const param = { ...this.listQuery, source, queryTimeType, customerOrderStatus }
      if (this.isReadyConfirm) param.todoTaskQuery = true
      if (this.listQuery.timeRange && this.listQuery.timeRange.length > 1) {
        param.startTime = this.listQuery.timeRange[0]
        param.endTime = this.listQuery.timeRange[1]
      }
      ApiCustomerOrder.customerOrderRepairPage({ ...param })
        .then((res) => {
          this.tableLoading = false
          this.list = res.result || []
          this.total = res.total || 0
          // this.orderNum = res.total || 0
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
.service-station-page {
  padding: 0;
  overflow: hidden;
  position: relative;
  display: flex;

  .page-content {
    position: relative;
    flex: 1;
    padding: 0;
    height: calc(100vh - 58px);
    overflow-y: auto;
    transition: margin 0.3s ease;
    padding: 0 20px 20px;
    // 2.8.1-新增快速筛选条件
    .page_title {
      display: flex;
      align-items: center;
      justify-content: space-between;
      box-sizing: border-box;
      padding: 20px 0;
      .rapid_screening {
        display: flex;
        align-items: center;
      }
    }
  }
}

.orgtree-collapse {
  height: 24px;
  background: #ffffff;
  border-radius: 100px 0px 0px 100px;
  border: 1px solid #dfe0e4;
  position: absolute;
  top: 120px;
  left: 260px;
  z-index: 99;
  cursor: pointer;
  transition: all 0.3s;

  img {
    width: 16px;
  }

  transition: left 0.3s ease;
  /* 定义过渡效果 */
  width: 0;
  overflow: hidden;
  border-right: none;
}

.orgtree-collapse-active {
  width: 24px;
  left: 0;
  border-radius: 0 100px 100px 0px;
  border-left: none;

  img {
    transform: rotate(180deg);
  }
}

.fcc {
  display: flex;
  justify-content: center;
  align-items: center;
}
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
</style>
