<template>
  <div class="app-container column-flex main-page order-page">
    <div class="order-title-line">
      <span class="title">工程单</span>
      <el-button type="primary" size="small" @click="tapNewOrder" v-hasPermission="'createProject'">新建工单</el-button>
    </div>
    <div class="page-content">
      <el-alert class="tip-alert" type="info" show-icon v-if="unAuditCount > 0">
        <span>累计 {{ unAuditCount }} 条工程单未审核，请及时处理</span>
        <el-button type="text" class="alert-link" @click="linkUnAudit">查看</el-button>
      </el-alert>
      <div class="filter-line-container">
        <el-form class="filter-line-form" size="small">
          <el-form-item>
            <div class="flex-container">
              <el-select v-model="listQuery.queryTimeType" class="short-cell" clearable>
                <template v-for="item in filterTimes">
                  <el-option :label="item.label" :value="item.prop" :key="item.prop" />
                </template>
              </el-select>
              <div class="time-value paddingl10">
                <el-date-picker v-model="listQuery.beginTime"
                  value-format="yyyy-MM-dd" class="short-cell" type="date" placeholder="开始时间" />
                至
                <el-date-picker v-model="listQuery.endTime"
                  value-format="yyyy-MM-dd" class="short-cell" type="date" placeholder="结束时间" />
              </div>
            </div>
          </el-form-item>
          <el-form-item>
            <el-select placeholder="选择订单状态" v-model="listQuery.status" clearable>
              <template v-for="(item, index) in ProjectOrderStatusList">
                <el-option :key="index" :label="item.label" :value="item.key" />
              </template>
            </el-select>
          </el-form-item>
          <el-form-item>
            <el-input placeholder="输入外包商名称" class="media-cell" v-model="listQuery.outsourcerName" />
          </el-form-item>
          <el-form-item>
            <el-input placeholder="请输入客户名称" class="media-cell" v-model="listQuery.customerName" />
          </el-form-item>
          <el-form-item>
            <el-button type="primary" @click="reQueryList">查询</el-button>
            <el-button type="primary" v-hasPermission="'batExportProject'">批量导出</el-button>
          </el-form-item>
        </el-form>
      </div>
      <elf-table
        @rowClick="tapRow"
        align="left"
        :data="list"
        :column-rules="tableRules"
        bold-head
        :loading="tableLoading"
      >
        <template slot="chargeUserInfo" slot-scope="scope">
          <div class="avatar-user">
            <el-image
              fit="cover"
              style="width: 36px;height: 36px; border-radius: 50%;"
              v-if="scope.cell"
              :src="scope.cell.avatar || DefaultAvatar"
            />
            <span class="avatar-name" v-if="scope.cell">{{ scope.cell.name }}</span>
          </div>
        </template>
        <template slot-scope="scope" slot="status">
          <order-tag :order-status="ProjectOrderStatus[scope.cell]" size="small" />
        </template>
        <template slot-scope="scope" slot="process">
          <order-progress :percentage="percentageValue(scope.row.progress, totalProgress)" />
        </template>
        <template slot="outsourcer" slot-scope="scope">
          <el-button v-if="scope.cell" type="text">{{ scope.cell.name }}</el-button>
        </template>
        <template slot="overdue" slot-scope="scope">
          <order-due-tag :overdue-days="scope.cell.overdueDays" :overdue-status="scope.cell.overdueStatus" />
        </template>
      </elf-table>
      <pagination :total="total" :pageNo.sync="listQuery.pageNo" :pageSize.sync="listQuery.pageSize" @pageChange="queryList" />
    </div>
  </div>
</template>

<script>
import { ProjectOrderStatusList, ProjectOrderStatus, OrderDueStatus } from '../../config/enums'
import OrderMenu from './components/orderMenu'
import ElfTable from '../../components/elfTable'
import Utils from './../../utils'
import Pagination from '../../components/pagination/contentSettingStyle'
// import ApiOrder from '@/apis/order'
import ApiProject from '@/apis/project'
import OrderTag from './components/orderTag'
import OrderProgress from './components/orderProgress'
import OrderDueTag from './components/orderDueTag'
import DefaultAvatar from './../../assets/imgs/avatar.png'

const filterTimes = [
  { prop: 0, label: '审核时间' },
  { prop: 3, label: '按计划开工时间' },
  { prop: 4, label: '按计划竣工时间' },
  { prop: 2, label: '终审时间' }
]

export default {
  name: 'projectOrder',
  components: { OrderDueTag, OrderProgress, OrderTag, Pagination, ElfTable, OrderMenu },
  data() {
    return {
      DefaultAvatar,
      ProjectOrderStatusList,
      ProjectOrderStatus,
      filterTimes,
      list: [],
      total: 0,
      unAuditCount: 0,
      tableLoading: false,
      totalProgress: 100,
      listQuery: {
        pageNo: 1,
        pageSize: 10,
        beginTime: '', //筛选的开始时间
        endTime: '', //筛选的结束时间
        queryTimeType: 0,
        status: '',
        outsourcerName: '', //外包商名称
        customerName: ''
      },
      tableRules: [
        { label: '单号', prop: 'orderNo', width: '140px', fixed: 'left' },
        { label: '项目名称', prop: 'name', width: '160px' },
        { label: '项目负责人', prop: 'chargeUserInfo', width: '160px', slot: true },
        { label: '状态', prop: 'status', slot: true, width: '120px' },
        {
          label: '审核立项时间',
          prop: 'createTime',
          render: (val) => Utils.timeFormat(val, 'YYYY-MM-DD HH:mm'),
          width: '140px'
        },
        {
          label: '计划开工日期',
          prop: 'planStartTime',
          render: (val) => Utils.timeFormat(val, 'YYYY/MM/DD'),
          width: '120px'
        },
        {
          label: '计划竣工日期',
          prop: 'planEndTime',
          render: (val) => Utils.timeFormat(val, 'YYYY/MM/DD'),
          width: '120px'
        },
        { label: '工作项完成度', prop: 'process', slot: true, width: '260px' },
        { label: '外包商', prop: 'outsourcer', width: '140px', slot: true },
        { label: '客户方', prop: 'customerName', width: '140px' },
        { label: '项目区域', prop: 'address', width: '180px', render: (val) => Utils.getFullAddress(val) },
        { label: '项目类型', prop: 'typeName' },
        { label: '时效', prop: 'overdue', slot: true, width: '120px' },
        {
          label: '完成状态',
          prop: 'achieveStatus',
          path: 'overdue.overdueStatus',
          fixed: 'right',
          width: '120px',
          className: 'blue',
          render: (val) => OrderDueStatus[val].label || ''
        }
      ]
    }
  },
  mounted() {
    this.queryList()
  },
  watch: {
    $route(to, from) {
      if (to.path=="/order/orderList/ProjectOrderList") {
        this.queryList();
      }
    }
  },
  methods: {
    percentageValue(percentage, total) {
      return +Utils.autoFixed((100 * percentage) / total, 1)
    },
    linkUnAudit() {
      this.listQuery.status = ProjectOrderStatus.READY_AUDIT.key
      this.reQueryList()
    },
    tapNewOrder() {
      this.$perHistory.push(this.$pathKeys.ProjectCreate)
    },
    tapRow(row) {
      this.$perHistory.push({
        key: this.$pathKeys.ProjectOrderDetail,
        query: { orderNo: row.orderNo }
      })
    },
    reQueryList() {
      this.listQuery.pageNo = 1
      this.queryList()
    },
    queryList() {
      this.tableLoading = true
      ApiProject.orderList(this.listQuery)
        .then((res) => {
          this.tableLoading = false
          this.list = res.result || []
          this.total = res.total || 0
          this.unAuditCount = res.unAuditCount
          this.totalProgress = res.totalProgress || 100
        })
        .catch((err) => {
          this.tableLoading = false
          err.errMsg && this.$message.error(err.errMsg)
        })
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
  .avatar-user {
    align-items: center;
    display: flex;
    .avatar-name {
      flex: 1;
      padding-left: 5px;
      line-height: 18px;
    }
  }
}
</style>
