<template>
  <div class="app-container main-page monitor-process-page">
    <PageTitle :title="`巡检项目（${listTotal}）`" style="padding-top: 16px">
      <el-button size="small" type="primary" v-hasPermission="'addInspectionProject'" @click="tapNewOrder"
        >添加巡检项目</el-button
      >
    </PageTitle>
    <div class="filter-line-container">
      <el-form size="small" :model="queryForm" ref="queryRef" :inline="true">
        <FormInput v-model="queryForm.keyword" placeholder="请输入项目编号/项目名称"></FormInput>
        <FormInput v-model="queryForm.customerTenantName" placeholder="请输入客户商名称"></FormInput>
        <FormInput v-model="queryForm.customerName" placeholder="请输入合同方名称"></FormInput>
        <FormSelect v-model="queryForm.frequency" placeholder="请选择巡检类型" :options="monitorTypeList" />
        <FormSelect
          placeholder="请选择项目状态"
          v-model="queryForm.status"
          :options="monitorProcessStatusList"
        ></FormSelect>
        <el-form-item>
          <el-button style="vertical-align: middle" type="primary" @click="onSearch()">查询</el-button>
          <el-button style="vertical-align: middle" @click="resetData()">重置</el-button>
        </el-form-item>
      </el-form>
    </div>
    <elf-table
      :column-rules="tableRules"
      :data="list"
      bold-head
      align="left"
      class="page-table"
      :loading="tableLoading"
      settingHeader
    >
      <!-- 单号点击 -->
      <template slot="orderNo" slot-scope="{ row }">
        <el-button @click="tapRow(row)" type="text">{{ row.orderNo }}</el-button>
      </template>
      <!-- 巡检任务 -->
      <template slot="taskOverview" slot-scope="{ row }">
        <div style="margin: 0">
          未发布: {{ row.taskReadyPublishNum }}<br />
          进行中: {{ row.taskReadyCompleteNum }}<br />
          已完成: {{ row.taskFinishedNum }}
        </div>
      </template>
      <!-- 项目状态tag -->
      <template slot-scope="{ row }" slot="statusDesc">
        <order-tag :order-status="monitorProcessStatus[row.status]" size="small" />
      </template>
      <template slot-scope="{ row }" slot="beginTimeDesc">
        <p>{{ row.beginTimeDesc }}</p>
        <p>{{ row.endTimeDesc }}</p>
      </template>
    </elf-table>
    <pagination
      :total="listTotal"
      :pageNo.sync="queryForm.pageNo"
      :pageSize.sync="queryForm.pageSize"
      @pageChange="queryList"
    />
  </div>
</template>

<script>
import PageTitle from '@/components/pageTitle'
import ElfTable from '@/components/elfTable/index'
import Pagination from '@/components/pagination/index'
import ApiInspection from '@/apis/inspection'
import { FormSelect, FormInput, FormDateRangePiceker } from '@/components/form'
import { monitorProcessTableRules, monitorProcessStatusList, monitorProcessStatus, monitorTypeList } from './formdes'
import Utils from '@/utils'
import OrderTag from '@/views/inspectionOrder/components/orderTag.vue'
export default {
  name: 'MonitorProcess',
  components: {
    ElfTable,
    Pagination,
    FormSelect,
    FormInput,
    FormDateRangePiceker,
    PageTitle,
    OrderTag
  },
  data() {
    return {
      monitorTypeList, //巡检类型列表
      monitorProcessStatusList, //项目类型列表
      queryForm: {
        //搜索表单
        pageNo: 1,
        pageSize: 10,
        keyword: '',
        customerTenantName: '',
        customerName: '',
        frequency: '',
        status: ''
      },
      listTotal: 0,
      list: [],
      modelList: [], //模板列表
      tableLoading: false, //表格loading
      tableRules: monitorProcessTableRules, //表头
      currentOrderNo: '',
      monitorProcessStatus
    }
  },
  activated() {
    this.queryList()
  },
  mounted() {
    this.queryList()
  },
  watch: {},
  methods: {
    /// ************** 进场请求  **************
    //进场请求 - 查询巡检项目列表
    async queryList() {
      this.tableLoading = true
      try {
        const res = await ApiInspection.getInspectionPage(this.queryForm)
        res.result.forEach((item) => {
          item.frequencyDesc = `【${item.frequencyDesc}】`
          item.beginTimeDesc = Utils.timeFormat(item.beginTime, 'YYYY-MM-DD')
          item.endTimeDesc = Utils.timeFormat(item.endTime, 'YYYY-MM-DD')
          item.finishTimeDesc = Utils.timeFormat(item.finishTime, 'YYYY-MM-DD HH:mm')
          item.createTimeDesc = Utils.timeFormat(item.createTime, 'YYYY-MM-DD HH:mm')
        })
        this.listTotal = res.total
        this.list = res.result
        this.tableLoading = false
      } catch (err) {
        err.errMsg && this.$message.error(err.errMsg)
        this.tableLoading = false
      }
    },
    //表单操作 - 查询按钮
    onSearch() {
      this.queryForm.pageNo = 1
      this.queryList()
    },
    resetData() {
      this.queryForm.keyword = ''
      this.queryForm.customerTenantName = ''
      this.queryForm.customerName = ''
      this.queryForm.frequency = ''
      this.queryForm.status = ''
      this.onSearch()
    },
    //表单操作 - 单号点击/查看巡检任务详情
    tapRow(row) {
      const { orderNo, id } = row
      this.$router.push({
        path: '/inspectionProjects/inspectionProjectsDetail',
        query: { orderNo, id }
      })
    },
    //表格数据及操作 - 项目状态数据回显
    getStatusObj(row) {
      return monitorProcessStatus[row.status] || null
    },
    timeFormat(val) {
      return Utils.timeFormat(val, 'YYYY-MM-DD')
    },
    //添加巡检项目
    tapNewOrder() {
      this.$router.push('/inspectionProjects/addInspectionProject')
    }
  }
}
</script>

<style scoped lang="scss">
.monitor-process-page {
  padding-top: 0;

  .process-page-content {
    .title-line {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      padding: 5px 0;
      flex-direction: row;
      line-height: 40px;

      .title {
        font-size: 16px;
        font-weight: bold;
      }
    }

    .filter-line-container {
      padding: 0;
      padding-top: 5px;
      padding-bottom: 5px;
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
    }

    .page-table {
      padding: 0;
    }
  }
}
</style>
