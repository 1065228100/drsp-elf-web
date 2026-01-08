<template>
  <div class="inspectionTaskList warpBox" style="margin: 16px 20px">
    <PageTitle :title="`排查任务（${listQuery.total}）`">
      <el-button
        v-if="diagnosisInfo.status == 'IN_PROGRESS'"
        v-hasPermission="'addTask'"
        type="primary"
        size="small"
        :disabled="tableLoading"
        @click="tapNewTask"
        >新建排查任务</el-button
      >
    </PageTitle>
    <div class="fliter fc">
      <div
        class="fliter-item fcc"
        :class="{ 'fliter-item-active': listQuery.status === item.key }"
        v-for="(item, index) in statusList"
        :key="index"
        @click="changeStatus(item)"
      >
        <svg-icon class="fliter-item-icon" :icon-class="item.icon" />
        <p class="fliter-item-title">{{ `${item.label}(${item.num})` }}</p>
      </div>
    </div>
    <el-form class="filter-line-form" size="small">
      <FormInput placeholder="请输入任务编号/任务名称" v-model="listQuery.keyword" />
      <FormSelect placeholder="请选择排查周期" v-model="listQuery.cycle" :options="circularList" />
      <el-form-item>
        <el-button :disabled="tableLoading" type="primary" @click="onSearch()">查询</el-button>
        <el-button :disabled="tableLoading" @click="resetData()">重置</el-button>
      </el-form-item>
    </el-form>
    <div class="content-wrap" style="margin-top: 4px">
      <elf-table
        style="padding: 16px"
        :column-rules="tableRules"
        :data="taskList"
        bold-head
        border
        align="left"
        :loading="tableLoading"
      >
        <!-- 排查单编号 -->
        <template slot="orderNo" slot-scope="{ row }">
          <el-button type="text" v-if="row.orderNo" @click="tapOrderNo(row)">
            {{ row.orderNo }}
          </el-button>
        </template>
        <!-- 排查内容 -->
        <!-- <template slot="templateName" slot-scope="{ row }">
          <el-button type="text" v-if="row.templateName" @click="openTemplateDialog(row)">
            {{ row.templateName }}
          </el-button>
        </template> -->
        <!-- 任务状态 -->
        <template slot="status" slot-scope="{ row }">
          <OrderTag :order-status="diagnosisTaskStatusMap[row.status]" size="small" />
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
        :total="listQuery.total"
        :pageNo.sync="listQuery.pageNo"
        :pageSize.sync="listQuery.pageSize"
        @pageChange="queryList"
      />
    </div>
  </div>
</template>

<script>
import ApiInspection from '@/apis/inspection'
import { diagnosisDetailTableRules, diagnosisTaskStatusMap } from '@/views/Diagnosis/js/formdes.js'
import PageTitle from '@/components/pageTitle'
import { FormSelect, FormInput } from '@/components/form'
import OrderTag from '@/views/Diagnosis/components/orderTag.vue'
import ElfTable from '@/components/elfTable'
import Pagination from '@/components/pagination/index'

import Utils from '@/utils'
export default {
  name: 'InspectionTaskList',
  props: {
    // 项目详情对象
    diagnosisInfo: {
      type: Object,
      default: () => {
        return {}
      }
    },
    //排查周期列表
    circularList: {
      type: Array,
      default: () => {
        return []
      }
    }
  },
  components: { PageTitle, FormSelect, FormInput, OrderTag, ElfTable, Pagination },
  data() {
    return {
      tableLoading: false,
      listQuery: {
        pageNo: 1,
        pageSize: 10,
        total: 0,
        keyword: '',
        cycle: '',
        status: '',
        ignoreProvider: true
      },
      tableRules: diagnosisDetailTableRules,
      taskList: [], //排查任务列表
      diagnosisTaskStatusMap
    }
  },
  computed: {
    id() {
      return this.$route.query.id
    },
    statusList() {
      return [
        { key: '', label: '全部', num: this.diagnosisInfo.taskOrderNum || 0, icon: 'inspectionTask-all' },
        {
          key: 0,
          label: '未发布',
          num: this.diagnosisInfo.taskReadyPublishNum || 0,
          icon: 'inspectionTask-notFinish'
        },
        { key: 1, label: '进行中', num: this.diagnosisInfo.taskReadyCompleteNum || 0, icon: 'inspectionTask-finish' },
        { key: 2, label: '已完成', num: this.diagnosisInfo.taskFinishedNum || 0, icon: 'inspectionTask-over' }
      ]
    }
  },
  created() {
    this.queryList()
  },
  methods: {
    //1.1 进场请求 - 查询排查任务列表/查询服务计划列表
    async queryList() {
      try {
        this.tableLoading = true
        const res = await ApiInspection.getInspectionTaskPage({
          ...this.listQuery,
          maintainId: this.id,
          source: 3
        })
        this.listQuery.total = res.total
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
        this.$emit('changeTaskNum', this.taskList)
      } catch (err) {
        err.errMsg && this.$message.error(err.errMsg)
        this.tableLoading = false
      }
    },
    onSearch() {
      this.listQuery.pageNo = 1
      this.queryList()
    },
    resetData() {
      this.listQuery.keyword = ''
      this.listQuery.cycle = ''
      this.onSearch()
    },
    //改变状态
    changeStatus(item) {
      if (this.listQuery.status === item.key) {
        return
      }
      this.listQuery.status = item.key
      this.listQuery.pageNo = 1
      this.onSearch()
    },

    //新建排查任务
    tapNewTask() {
      this.$perHistory.push({
        key: this.$pathKeys.DiagnosisTaskCreate,
        query: { maintainId: this.id }
      })
    },
    tapOrderNo(row) {
      const back = location.pathname + location.search
      this.$perHistory.push({
        key: this.$pathKeys.DiagnosisTaskDetail,
        query: {
          orderNo: row.orderNo,
          orderId: row.id,
          back
        }
      })
    },
    timeFormat(value) {
      return Utils.timeFormat(value, 'YYYY-MM-DD')
    }
  }
}
</script>
<style lang="scss" scoped>
.inspectionTaskList {
  .fliter {
    margin-bottom: 20px;

    .fliter-item {
      padding: 10px 24px;
      border-radius: 20px;
      background-color: #ffffff;
      border: 1px solid #dbe7ff;
      margin-right: 24px;
      cursor: pointer;

      .fliter-item-title {
        line-height: 20px;
        font-family: PingFangSC-Medium;
        font-size: 14px;
        color: #222222;
        margin-left: 6px;
      }

      .fliter-item-icon {
        color: #98bcff;
      }
    }

    .fliter-item-active {
      background-color: #317dff;
      border: 1px solid #317dff;

      .fliter-item-title {
        color: #ffffff;
      }

      .fliter-item-icon {
        color: #ffffff;
      }
    }
  }
}
</style>
