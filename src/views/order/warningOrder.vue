<template>
  <div class="app-container main-page column-flex order-page">
    <div class="order-title-line">
      <span class="title">预警单</span>
    </div>
    <div class="page-content">
      <el-alert class="tip-alert" type="info" show-icon v-if="!!noHandleNum">
        <span>累计{{ noHandleNum }}条客户报修工单未响应，请及时处理</span>
        <el-button type="text" class="alert-link">查看</el-button>
      </el-alert>
      <div class="filter-line-container">
        <el-form class="filter-line-form" size="small">
          <el-form-item>
            <div class="flex-container">
              <el-select v-model="filterTimeType" class="short-cell">
                <template v-for="item in filterTimes">
                  <el-option :label="item.label" :value="item.prop" :key="item.prop" />
                </template>
              </el-select>
              <div class="time-value paddingl10">
                <el-date-picker
                  v-model="listQuery.faultBeginTime"
                  class="short-cell"
                  type="date"
                  placeholder="开始时间"
                />
                至
                <el-date-picker
                  v-model="listQuery.faultEndTime"
                  class="short-cell"
                  type="date"
                  placeholder="结束时间"
                />
              </div>
            </div>
          </el-form-item>
          <el-form-item>
            <el-select v-model="listQuery.status" placeholder="请选择订单处理状态" clearable>
              <template v-for="(item, index) in faultStatusList">
                <el-option :key="index" :value="index" :label="OrderHandleStatus[item]['label']" />
              </template>
            </el-select>
          </el-form-item>
          <el-form-item>
            <el-select placeholder="请选择故障告警类型" v-model="listQuery.traceId" clearable>
              <el-option
                v-for="(item, index) in faultTypeList"
                :key="index"
                :label="item.faultName"
                :value="item.faultCode"
              />
            </el-select>
          </el-form-item>
          <el-form-item>
            <el-button type="primary" @click="queryList">查询</el-button>
            <!-- <el-button type="primary">批量导出</el-button> -->
          </el-form-item>
        </el-form>
      </div>
      <elf-table :column-rules="tableRules" :loading="tableLoading" bold-head :data="list" align="left">
        <template slot-scope="scope" slot="status">
          <order-tag :order-status="faultStatusList[scope.cell]" size="small" />
        </template>
        <template slot-scope="scope" slot="overdue">
          <order-due-tag :overdue-days="scope.cell.overdueDays" :overdue-status="scope.cell.overdueStatus" />
        </template>
        <template slot-scope="scope" slot="operation">
          <el-button
            v-if="scope.row.status === OrderHandleStatus.BEFORE_PROCESS.prop"
            type="primary"
            plain
            size="mini"
            v-hasPermission="'warningHandle'"
            @click="() => handleWarning(scope.row)"
          >
            告警处理
          </el-button>
          <el-button
            v-else-if="getHandleStatus(scope.row.status).isDetail"
            type="primary"
            plain
            v-hasPermission="'warningOrderDetail'"
            size="mini"
            @click="() => tapRow(scope.row)"
          >
            工单详情
          </el-button>
          <div v-else>--</div>
        </template>
      </elf-table>
      <pagination :total="total" :pageNo.sync="listQuery.pageNo" :pageSize.sync="listQuery.pageSize" @pageChange="queryList" />
    </div>
    <handle-warning-dialog
      v-if="handleWarningDialogVisible"
      :dialogVisible.sync="handleWarningDialogVisible"
      @onClose="handleWarningDialogVisible = false"
      @success="onSuccess"
      :rowData="operatingRow"
      :tableData="engineerTableData"
    />
  </div>
</template>

<script>
import OrderMenu from './components/orderMenu'
import Pagination from '../../components/pagination/index'
import ElfTable from '../../components/elfTable'
import { OrderHandleStatus, OrderHandleStatusList } from '../../config/enums'
import Utils from './../../utils'
import OrderTag from './components/orderTag'
import ApiWarning from '@/apis/warning'
import OrderDueTag from './components/orderDueTag'
import HandleWarningDialog from './components/handleWarningDialog'

const filterTimes = [
  {
    prop: -1,
    label: '上报时间'
  }
]

const deviceTypes = {
  '1': '视频',
  '2': '传感'
}

const tableRules = [
  { label: '单号', prop: 'id', fixed: 'left' },
  { label: '设备名称', prop: 'deviceName', width: '140px' },
  { label: '通道名称', prop: 'channelName', width: '140px' },
  {
    label: '设备类型',
    prop: 'deviceType',
    render: (val) => {
      return deviceTypes[val]
    }
  },
  { label: '故障告警', prop: 'faultName', width: '180px' },
  {
    label: '检测上报时间',
    prop: 'faultTime',
    width: '140px',
    render: (val) => {
      return Utils.timeFormat(val, 'YYYY.MM.DD')
    }
  },
  { label: '客户名称', prop: 'customer', width: '160px' },
  { label: '联系电话', prop: 'telNo', width: '140px' },
  { label: '联系地址', prop: 'address', width: '180px', render: (val) => Utils.getPCAAddress(val) },
  { label: '处理状态', prop: 'status', render: (val) => OrderHandleStatusList[val]['label'] },
  { label: '操作', prop: 'operation', slot: true, width: '100px', fixed: 'right' }
]

export default {
  name: 'warningOrder',
  components: { OrderDueTag, OrderTag, Pagination, ElfTable, OrderMenu, HandleWarningDialog },
  data() {
    return {
      filterTimes,
      OrderHandleStatus,
      list: [],
      tableRules,
      tableLoading: false,
      total: 0,
      faultTypeList: [],
      faultStatusList: [],
      filterTimeType: '上报时间', //默认是按建单时间
      noHandleNum: '',
      handleWarningDialogVisible: false,
      listQuery: {
        pageNo: 1,
        pageSize: 10,
        faultBeginTime: '',
        faultEndTime: '',
        status: '',
        traceId: ''
      },
      operatingRow: {}, // 正在操作的行
      engineerTableData: []
    }
  },
  mounted() {
    this.queryFaultTypeList()
    this.queryFaultStatusList()
    this.queryNoHandleNum()
    this.queryList()
  },
  methods: {
    getHandleStatus(status) {
      let hand = OrderHandleStatusList.find((item) => item.prop === status)
      return hand || {}
    },
    //点击新建工单
    tapNewOrder() {
      this.$perHistory.push(this.$pathKeys.InspectionCreate)
    },

    queryList() {
      this.tableLoading = true

      ApiWarning.orderList({ ...this.listQuery })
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
    queryFaultTypeList() {
      ApiWarning.faultTypeList()
        .then((res) => {
          this.faultTypeList = res.result
        })
        .catch((err) => {
          err.errMsg && this.$message.error(err.errMsg)
        })
    },
    queryFaultStatusList() {
      ApiWarning.faultStatusList()
        .then((res) => {
          this.faultStatusList = res.result
        })
        .catch((err) => {
          err.errMsg && this.$message.error(err.errMsg)
        })
    },
    onSuccess() {
      this.handleWarningDialogVisible = false
      this.queryList()
    },
    queryNoHandleNum() {
      ApiWarning.noHandleNum()
        .then((res) => {
          this.noHandleNum = res
        })
        .catch((err) => {
          err.errMsg && this.$message.error(err.errMsg)
        })
    },
    tapRow(row) {
      if (row.orderNo) {
        this.$perHistory.push({ key: this.$pathKeys.RepairDetail, query: { orderNo: row.orderNo } })
      } else {
        this.$message.error('订单异常')
      }
    },
    handleWarning(row) {
      this.operatingRow = row
      this.handleWarningDialogVisible = true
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
</style>
