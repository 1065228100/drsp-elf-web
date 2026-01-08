<template>
  <div class="main-page monitor-process-page">
    <OrgCustomerTree @selectOrg="selectOrg" @selectCustomer="selectCustomer"></OrgCustomerTree>
    <div class="page-content">
      <PageTitle :title="`排查任务（${params.total}）`">
        <el-button v-hasPermission="'addTask'" size="small" type="primary" @click="tapNewOrder">新建排查任务</el-button>
      </PageTitle>
      <div class="table-box filter-line-form">
        <el-form :model="params" ref="queryRef" :inline="true" size="small">
          <FormInput style="width: 200px" v-model="params.keyword" placeholder="请输入任务编号/任务名称"></FormInput>
          <FormInput v-model="params.maintainName" placeholder="请输入项目名称"></FormInput>
          <FormInput v-model="params.customerName" placeholder="请输入下单机构名称"></FormInput>
          <FormInput v-model="params.customerTenantName" placeholder="请输入客户商名称"></FormInput>
          <FormInput v-model="params.cycle" placeholder="请输入排查周期" />
          <FormSelect v-model="params.status" placeholder="请选择任务状态" :options="statusList" />
          <el-form-item>
            <el-button type="primary" @click="onSearch()">查询</el-button>
            <el-button @click="resetData()">重置</el-button>
          </el-form-item>
        </el-form>
        <div class="fec" style="padding-bottom: 10px">
          <span style="padding-right: 10px">包含辖内</span>
          <el-switch :disabled="tableLoading" v-model="params.includeChildAll" @change="onSearch()" />
        </div>
        <elf-table
          :column-rules="tableRules"
          :data="taskList"
          bold-head
          align="left"
          class="page-table"
          :loading="tableLoading"
          settingHeader
        >
          <!-- 任务单号 -->
          <template slot="orderNo" slot-scope="{ row }">
            <el-button type="text" @click="linkOrderNo(row)">{{ row.orderNo }}</el-button>
          </template>
          <!-- 任务状态 -->
          <template slot="status" slot-scope="{ row }">
            <OrderTag :order-status="taskStatus[row.status]" size="small" />
          </template>
          <!-- 排查范围 -->
          <template slot="customers" slot-scope="{ row }">
            <el-button type="text" v-if="row.templateName" @click="openRangeDialog(row)"> 查看排查范围 </el-button>
          </template>
          <!-- 任务进度 -->
          <template slot="progress" slot-scope="{ row }">
            {{ row.finishedNum + row.terminatedNum }}/{{ row.orderNum }}
          </template>
          <!-- 排查起止时间 -->
          <template slot="startTime" slot-scope="{ row }">
            {{ timeFormat(row.startTime) }}<br />
            {{ timeFormat(row.endTime) }}
          </template>
        </elf-table>
        <pagination
          :total="params.total"
          :pageNo.sync="params.pageNo"
          :pageSize.sync="params.pageSize"
          @pageChange="queryList"
        />
      </div>
    </div>
    <!--查看排查范围 -->
    <SelectDiagnosisRangeDialog ref="selectDiagnosisRangeDialog"></SelectDiagnosisRangeDialog>
  </div>
</template>

<script>
import PageTitle from '@/components/pageTitle'
import OrgCustomerTree from '@/components/orgTree/orgCustomerTree'
import ElfTable from '@/components/elfTable/index'
import Pagination from '@/components/pagination/index'
import ProviderSelect from '@/components/providerSelect/search'
import ApiInspection from '@/apis/inspection'
import { FormSelect, FormInput, FormProviderCascader } from '@/components/form'
import { planTableRules, diagnosisTaskStatusList, diagnosisTaskStatusMap } from '@/views/Diagnosis/js/formdes.js'
import OrderTag from '@/views/Diagnosis/components/orderTag.vue'
import SelectDiagnosisRangeDialog from '@\/views/Diagnosis/components/dialogs/selectDiagnosisRangeDialog.vue'
import Utils from '@/utils'
export default {
  name: 'diagnosisTask',
  components: {
    ElfTable,
    OrgCustomerTree,
    Pagination,
    ProviderSelect,
    FormSelect,
    FormInput,
    FormProviderCascader,

    PageTitle,
    OrderTag,
    SelectDiagnosisRangeDialog
  },
  data() {
    return {
      circularList: [], //排查周期列表
      statusList: diagnosisTaskStatusList, //任务状态列表
      params: {
        pageNo: 1,
        pageSize: 10,
        total: 0,
        providerId: '',
        maintainName: '',
        keyword: '',
        customerTenantName: '',
        customerName: '',
        cycle: '',
        status: '',
        statusSet: [0, 1, 2],
        includeChildAll: true,
        source: 3
      },
      taskList: [],
      tableLoading: false,
      tableRules: planTableRules,
      taskStatus: diagnosisTaskStatusMap,
      templateObj: {} //排查模板
    }
  },
  activated() {
    this.queryList()
  },
  methods: {
    /// ************** 1.进场请求  **************
    //1.1进场请求 - 机构切换事件
    selectOrg(e) {
      this.params.customerId = ''
      this.params.providerId = e.id
      this.params.queryFrameworkType = 1
      this.onSearch()
    },
    //1.1进场请求 - 网点切换事件
    async selectCustomer(e) {
      this.params.customerId = e.id
      this.params.providerId = ''
      this.params.queryFrameworkType = 2
      this.onSearch()
    },
    //1.2进场请求- 获取排查任务列表
    async queryList() {
      try {
        this.tableLoading = true
        const res = await ApiInspection.getInspectionTaskPage(this.params)
        this.params.total = res.total
        const taskList = res.result || []
        taskList.forEach((v) => {
          v.startTimeDesc = Utils.timeFormat(v.startTime, 'YYYY-MM-DD')
          v.endTimeDesc = Utils.timeFormat(v.endTime, 'YYYY-MM-DD')
          v.createTimeDesc = Utils.timeFormat(v.createTime, 'YYYY-MM-DD HH:mm')
          v.finishTimeDesc = Utils.timeFormat(v.finishTime, 'YYYY-MM-DD HH:mm')
          v.publishTimeDesc = Utils.timeFormat(v.publishTime, 'YYYY-MM-DD HH:mm')
        })
        this.taskList = taskList
        this.tableLoading = false
      } catch (err) {
        err.errMsg && this.$message.error(err.errMsg)
        this.tableLoading = false
      }
    },

    /// ************** 2.按钮操作  **************
    //2.1按钮操作 - 添加排查项目
    tapNewOrder() {
      this.$perHistory.push({
        key: this.$pathKeys.DiagnosisTaskCreate,
        query: { maintainId: this.id }
      })
    },
    //2.3按钮操作 - - 查询
    onSearch() {
      this.params.pageNo = 1
      this.queryList()
    },
    //2.4按钮操作 - 重置
    resetData() {
      this.params.maintainName = ''
      this.params.keyword = ''
      this.params.customerTenantName = ''
      this.params.customerName = ''
      this.params.cycle = ''
      this.params.status = ''
      this.onSearch()
    },

    /// ************** 表格内事件  **************
    //表格内事件 - 任务单号点击跳转
    linkOrderNo(row) {
      this.$perHistory.push({
        key: this.$pathKeys.DiagnosisTaskDetail,
        query: {
          orderNo: row.orderNo,
          orderId: row.id
        }
      })
    },

    //表格操作 - 打开查看排查范围弹窗
    openRangeDialog(row) {
      this.$refs.selectDiagnosisRangeDialog.viewInit(row.customerId, row.customerIds)
    },
    progressNum(row) {
      const { customerNum, notFinishNum } = row
      if (customerNum == 0) {
        return 0
      }
      if (notFinishNum == 0) {
        return 100
      }
      const num = parseFloat(((customerNum - notFinishNum) / customerNum).toFixed(2))
      return parseInt(num * 100)
    },
    //表格按钮操作 -按钮显示 -  是否显示编辑任务按钮
    isEditTask(row) {
      if (row.status == 2) {
        return false
      }
      if (row.status == 0) {
        return true
      }
      return Date.now() < parseInt(row.endTime)
    },
    timeFormat(val) {
      return Utils.timeFormat(val, 'YYYY-MM-DD')
    }
  }
}
</script>

<style scoped lang="scss">
.monitor-process-page {
  padding: 0;
  overflow: hidden;
  display: flex;

  .page-content {
    position: relative;
    flex: 1;
    padding: 20px;
    box-sizing: border-box;
    height: calc(100vh - 58px);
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
