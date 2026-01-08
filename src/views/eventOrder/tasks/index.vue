<template>
  <div class="main-page monitor-process-page">
    <OrgTree ref="orgTree" @selectOrg="selectOrg" placeholder="站点名称"></OrgTree>
    <div class="page-content">
      <PageTitle :title="`巡检任务（${params.total}）`">
        <el-button v-hasPermission="'addInspectionTask'" size="small" type="primary"
          @click="tapNewOrder">新建巡检任务</el-button>
      </PageTitle>
      <div class="table-box filter-line-form">
        <el-form :model="params" ref="queryRef" :inline="true" size="small">
          <FormInput v-model="params.maintainName" placeholder="请输入项目名称"></FormInput>
          <FormInput style="width: 200px;" v-model="params.keyword" placeholder="请输入任务编号/任务名称"></FormInput>
          <FormInput v-model="params.customerName" placeholder="请输入合同方名称"></FormInput>
          <FormInput v-model="params.customerTenantName" placeholder="请输入客户商名称"></FormInput>
          <FormInput v-model="params.cycle" placeholder="请输入巡检周期" />
          <FormSelect v-model="params.status" placeholder="请选择任务状态" :options="statusList" />
          <el-form-item>
            <el-button type="primary" @click="onSearch()">查询</el-button>
            <el-button @click="resetData()">重置</el-button>
          </el-form-item>
        </el-form>
        <div class="fec" style="padding-bottom:10px;">
          <span style="padding-right: 10px;">包含辖内</span>
          <el-switch :disabled="tableLoading" v-model="params.includeChildAll" @change="onSearch()" />
        </div>
        <elf-table :column-rules="tableRules" :data="taskList" bold-head align="left" class="page-table"
          :loading="tableLoading" settingHeader>
          <!-- 任务单号 -->
          <template slot="orderNo" slot-scope="{row}">
            <el-button type="text" @click="linkOrderNo(row)">{{ row.orderNo }}</el-button>
          </template>
          <!-- 任务状态 -->
          <template slot="status" slot-scope="{row}">
            <OrderTag :order-status="taskStatus[row.status]" size="small" />
          </template>
          <!-- 巡检内容 -->
          <template slot="templateName" slot-scope="{row}">
            <el-button type="text" v-if="row.templateName" @click="openTemplateDialog(row)">
              {{ row.templateName }}
            </el-button>
          </template>
          <!-- 巡检范围 -->
          <template slot="customers" slot-scope="{row}">
            <el-button type="text" v-if="row.templateName" @click="openRangeDialog(row)">
              查看巡检范围
            </el-button>
          </template>
          <!-- 任务进度 -->
          <template slot="progress" slot-scope="{row}">
            {{ row.finishedNum + row.terminatedNum }}/{{ row.orderNum }}
          </template>
          <!-- 巡检起止时间 -->
          <template slot="startTime" slot-scope="{row}">
            {{ timeFormat(row.startTime) }}<br />
            {{ timeFormat(row.endTime) }}
          </template>
        </elf-table>
        <pagination :total="params.total" :pageNo.sync="params.pageNo" :pageSize.sync="params.pageSize"
          @pageChange="queryList" />
      </div>
    </div>

    <!-- 查看巡检模板 -->
    <TemplateDialog ref="templateDialog" />
    <!--查看巡检范围 -->
    <SelectInspectRangeDialog ref="selectInspectRangeDialog"></SelectInspectRangeDialog>
    <!-- 导出弹窗 -->
    <ExportDialog ref="exportDialog"></ExportDialog>
  </div>
</template>
 
<script>
import PageTitle from "@/components/pageTitle"
import OrgTree from "@/components/orgTree/childTreeIndex"
import ElfTable from '@/components/elfTable/index'
import Pagination from '@/components/pagination/index'
import ProviderSelect from '@/components/providerSelect/search'
import ApiInspection from '@/apis/inspection'
import { FormSelect, FormInput, FormProviderCascader } from "@/components/form"
import { planTableRules, inspectionTaskStatusList, inspectionTaskStatusMap } from "./formdes"
import ExportDialog from "@/views/order/components/exportDialog.vue"
import OrderTag from '@/views/inspectionOrder/components/orderTag.vue'
import TemplateDialog from "@/views/inspectionOrder/components/templateDialog.vue"
import SelectInspectRangeDialog from "@/views/inspectionOrder/inspectionTasks/component/selectInspectRangeDialog.vue"
import Utils from '@/utils'
export default {
  name: 'servicePlanManage',
  components: {
    ElfTable,
    OrgTree,
    Pagination,
    ProviderSelect,
    FormSelect,
    FormInput,
    FormProviderCascader,
    TemplateDialog,
    ExportDialog,
    PageTitle,
    OrderTag,
    SelectInspectRangeDialog
  },
  data() {
    return {
      circularList: [],//巡检周期列表
      statusList: inspectionTaskStatusList,//任务状态列表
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
        // statusSet: [1, 2],
        statusSet: [0, 1, 2],
        includeChildAll: true
      },
      taskList: [],
      tableLoading: false,
      tableRules: planTableRules,
      taskStatus: inspectionTaskStatusMap,
      templateObj: {}//巡检模板
    }
  },
  methods: {
    /// ************** 1.进场请求  **************
    //1.1进场请求 - 机构切换事件
    selectOrg(e) {
      this.params.providerId = e.id
      this.queryList()
    },
    //1.2进场请求- 获取巡检任务列表
    async queryList() {
      try {
        this.tableLoading = true
        const res = await ApiInspection.getInspectionTaskPage(this.params)
        this.params.total = res.total
        const taskList = res.result || []
        taskList.forEach(v => {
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
    //2.1按钮操作 - 添加巡检项目
    tapNewOrder() {
      this.$router.push('/inspectionTasks/addInspectionTask')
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
        key: this.$pathKeys.InspectionTaskDetail,
        query: {
          orderNo: row.orderNo,
          orderId: row.id
        }
      })
    },
    //表格操作 - 打开查看模板弹窗
    openTemplateDialog(row) {
      this.$refs.templateDialog.getTaskTemp(row.templateId)
    },
    //表格操作 - 打开查看巡检范围弹窗
    openRangeDialog(row) {
      this.$refs.selectInspectRangeDialog.viewInit(row.customerId, row.customerIds)
    },
    progressNum(row) {
      const { customerNum, notFinishNum } = row
      if (customerNum == 0) { return 0 }
      if (notFinishNum == 0) { return 100 }
      const num = parseFloat(((customerNum - notFinishNum) / customerNum).toFixed(2))
      return parseInt(num * 100)
    },
    //表格按钮操作 -按钮显示 -  是否显示编辑任务按钮
    isEditTask(row) {
      if (row.status == 2) { return false }
      if (row.status == 0) { return true }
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
