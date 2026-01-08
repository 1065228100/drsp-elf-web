<template>
  <div class="app-container main-page column-flex order-page contentSetting">
    <div class="order-title-line">
      <span class="title">事项单</span>
      <el-button type="primary" size="small" @click="tapNewOrder" v-hasPermission="'createItem'">新建工单</el-button>
    </div>
    <div class="page-content">
      <el-alert class="tip-alert" type="info" show-icon v-if="noResponseNum > 0">
        <span>累计 {{ noResponseNum }} 条超时未响应，请及时处理</span>
        <el-button type="text" class="alert-link" @click="linkResponse">查看</el-button>
      </el-alert>
      <div class="filter-line-container">
        <el-form class="filter-line-form" size="small" style='padding: 10px 10px 0 10px'>
          <FormInput v-model="listQuery.orderNo" placeholder="请输入事项单号" />
          <el-form-item>
            <el-cascader v-model="listQuery.providerIdsList" style="width: 200px" placeholder="请选择服务站"
              :options="serviceStationList" :props="{ multiple: true, checkStrictly: true, value: 'id', label: 'name' }"
              clearable :show-all-levels="false" :collapse-tags="true" @change="getEngineerList"
              popper-class="contentSettingCheckItemList-orgCascaderNew"
              class="contentSettingCheckItemList-orgTree"></el-cascader>
          </el-form-item>
          <FormSelect placeholder="请选择工程师" multiple collapseTags v-model="listQuery.engineerIds"
            :options="engineerList" />
          <FormSelect :clearable="false" v-model="listQuery.queryTimeType" :options="filterTimes" />
          <el-form-item>
            <div class="time-value ">
              <el-date-picker v-model="listQuery.beginTime" class="short-cell" type="date" placeholder="开始时间"
                value-format="yyyy-MM-dd" />
              <span style="font-size: 14px;margin: 0 5px">至</span>
              <el-date-picker v-model="listQuery.endTime" class="short-cell" type="date" placeholder="结束时间"
                value-format="yyyy-MM-dd" />
            </div>
          </el-form-item>
          <FormSelect placeholder="请选择事项类型" v-model="listQuery.typeId" :options="matterTypeList" />
          <FormSelect placeholder="请选择工单优先级" v-model="listQuery.priorityLevel" :options="orderPriorityList" />
          <FormSelect placeholder="请选择工单状态" v-model="listQuery.status" :options="OrderStatusList" />
          <!-- 2023-11-12去掉 -->
          <!-- <el-form-item>
            <el-select style="width: 200px" v-model="listQuery.overdue" placeholder="请选择完成状态" clearable
              popper-class="contentSettingPopper">
              <el-option v-for="(item, index) in OrderDueStatusList" :key="index" :value="item.prop"
                :label="item.label" />
            </el-select>
          </el-form-item> -->
          <FormSelect placeholder="请选择响应状态" v-model="listQuery.responseStatus" :options="responseStatusList" />
          <el-form-item>
            <el-button type="primary" @click="reQueryList">查询</el-button>
            <el-button type="primary" @click="exportData" v-hasPermission="'batExportItem'">批量导出</el-button>
          </el-form-item>
        </el-form>
      </div>
      <elf-table :column-rules="tableRules" :loading="tableLoading" bold-head :data="list" align="left" settingHeader>
        <template slot-scope="scope" slot="orderNo">
          <div style='height: 100%;width: 100%;cursor: pointer' @click="tapRow(scope.row)">
            <el-button type="text">{{ scope.cell }}</el-button>
          </div>
        </template>
        <template slot-scope="{cell}" slot="responseStatus">
          <p v-if="cell === '超时'" style="color: red;">超时</p>
          <p v-else-if="cell === '正常'" style="color: green;">正常</p>
          <p v-else>--</p>
        </template>
        <template slot-scope="{cell}" slot="overdue">
          <order-due-tag :overdue-days="cell.overdueDays" :overdue-status="cell.overdueStatus" />
        </template>
        <template slot-scope="{row}" slot="priorityLevelDesc">
          <span v-if="row.priorityLevel === 'URGENT'" style="color: red;">紧急</span>
          <span v-else-if="row.priorityLevel === 'HIGH'" style="color: #8400FF;">重要</span>
          <span v-else-if="row.priorityLevel === 'NORMAL'" style="color: blue;">一般</span>
          <span v-else>--</span>
        </template>
        <template slot-scope="{row}" slot="statusDesc">
          <order-tag :order-status="OrderStatus[row.status]" size="small" />
        </template>
      </elf-table>
      <pagination :total="total" :pageNo.sync="listQuery.pageNo" :pageSize.sync="listQuery.pageSize" @pageChange="queryList"
        padding="20px 20px 0 20px" />
    </div>

    <!-- 导出弹窗 -->
    <ExportDialog ref="exportDialog"></ExportDialog>
  </div>
</template>

<script>
import OrderMenu from './components/orderMenu'
import Pagination from '@/components/pagination/contentSettingStyle'
import ElfTable from '@/components/elfTable'
import { OrderDueStatusList, OrderStatus, OrderStatusList } from '@/config/enums'
import Utils from '@/utils'
import OrderTag from './components/orderTag'
import ApiMatter from '@/apis/matter'
import ApiOrder from '@/apis/order'
import OrderDueTag from './components/orderDueTag'
import { orderPriorityList, itemTableRules, itemFilterTimes, responseStatusList } from "./formdes"
import ApiCustomer from '@/apis/customer'
import { FormSelect, FormInput } from "@/components/form"
import ExportDialog from "@/views/order/components/exportDialog.vue"

export default {
  name: 'repairOrder',
  components: { OrderDueTag, OrderTag, Pagination, ElfTable, OrderMenu, FormSelect, FormInput, ExportDialog },
  data() {
    return {
      responseStatusList,
      filterTimes: itemFilterTimes,
      orderPriorityList,
      OrderDueStatusList,
      list: [],
      tableRules: itemTableRules,
      tableLoading: false,
      total: 0,
      noResponseNum: 0,
      deviceFaultList: [],
      listQuery: {
        pageNo: 1,
        pageSize: 10,
        orderNo: '',
        queryTimeType: 8, //默认是按完工时间
        beginTime: '',
        endTime: '',
        status: '',
        overdue: '',
        engineerName: '',
        device: '',
        faultTypeId: '',
        source: '',
        deviceNameId: null,
        providerIds: [],
        providerIdsList: [],
        engineerIds: [],
        responseStatus: '',
      },
      serviceStationList: [],
      engineerList: [],
      deviceList: [],
      drawerVisible: false,
      matterTypeList: [],
      OrderStatus,
      OrderStatusList
    }
  },
  mounted() {
    this.queryList()
    this.getServiceStation()
    this.getMatterTypeList()
  },
  watch: {
    $route(to, from) {
      if (to.path == "/order/orderList/itemOrderList") {
        this.queryList();
      }
    }
  },
  methods: {
    async getOrderNotResponseStat() {
      const res = await ApiOrder.getOrderNotResponseStat({ orderType: 4 })
      this.noResponseNum = res || 0
    },
    formatStatus(val) {
      let statusObj = OrderStatusList.find((x) => {
        return x.key == val
      })
      if (statusObj) {
        return statusObj
      }
      return {}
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
        .catch((err) => { })
    },
    getMatterTypeList() {
      ApiMatter.matterTypeList({}).then((res) => {
        res.result.forEach((x) => {
          x.label = x.name
          x.key = x.id
        })
        this.matterTypeList = res.result
      })
    },
    exportData() {
      this.$refs.exportDialog.initColumns({
        url: '/api/drsp_elf/matter/order/custom_export',
        name: '事项单报表.xlsx',
        params: { ...this.listQuery }
      })
    },
    beforeClose(done) {
      this.submitTreeData()
      done()
    },
    submitTreeData() {
      let customerIds = this.$refs.orgStationRef.getCheckedKeys()
      if (customerIds && customerIds.length > 0) {
        this.listQuery.customerIds = customerIds
      } else {
        delete this.listQuery.customerIds
      }
      this.queryList()
    },
    chooseClient() {
      this.drawerVisible = true
    },
    clearTreeData() {
      this.$refs.orgStationRef.setCheckedKeys([])
    },
    checkChange(data, checked) {
      this.ckeckedKeys(data, checked)
    },
    ckeckedKeys(data, checked) {
      if (data.children && data.children.length > 0) {
        for (let i = 0; i < data.children.length; i++) {
          if (!data.children[i].disable) {
            this.$refs.orgStationRef.setChecked(data.children[i].id, checked)
          }
          if (data.children[i].children && data.children[i].children.length > 0) {
            this.ckeckedKeys(data.children[i], checked)
          }
        }
      }
    },
    changeDevice() {
      this.listQuery.faultTypeId = ''
      this.deviceFaultList = []
      if (this.listQuery.deviceNameId) {
        ApiDevice.deviceFaultList({ type: 3, pid: this.listQuery.deviceNameId })
          .then((res) => {
            this.deviceFaultList = res.result
          })
          .catch((err) => {
            err.errMsg && this.$message.error(err.errMsg)
          })
      }
    },
    getEngineerList() {
      this.listQuery.engineerId = []
      this.listQuery.providerIds = this.listQuery.providerIdsList.map((x) => {
        return x[x.length - 1]
      })
      if (!this.listQuery.providerIds || this.listQuery.providerIds.length == 0) {
        this.engineerList = []
        return
      }
      ApiCustomer.engineerListWithProvider({ providerIds: this.listQuery.providerIds })
        .then((res) => {
          res.result.forEach((x) => {
            x.label = x.name
            x.key = x.userNo
          })
          this.engineerList = res.result
        })
        .catch((err) => { })
    },
    //点击新建工单
    tapNewOrder() {
      this.$perHistory.push(this.$pathKeys.ItemCreate)
    },
    //点击未响应 工单
    linkResponse() {
      //待回复
      this.listQuery.responseStatus = 1
      this.reQueryList()
    },
    reQueryList() {
      this.listQuery.pageNo = 1
      this.queryList()
    },
    queryList() {
      this.tableLoading = true
      this.getOrderNotResponseStat()
      ApiMatter.matterOrderPage({ ...this.listQuery })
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
      this.$perHistory.push({ key: this.$pathKeys.ItemOrderDetail, query: { orderNo: row.orderNo } })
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
}

.el-form-item {
  margin-right: 10px;
}
</style>
