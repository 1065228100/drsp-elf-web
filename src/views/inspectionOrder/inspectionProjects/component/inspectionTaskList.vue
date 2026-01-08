<!--
 * @Descripttion: 巡检项目详情内部的巡检任务列表
 * @Author: hehua
 * @Date: 2024-06-19 13:23:47
 * @LastEditors: hehua
 * @LastEditTime: 2024-07-23 15:53:01
-->
<template>
  <div class="inspectionTaskList warpBox" style="margin: 16px 20px;">
    <PageTitle :title="`巡检任务（${listQuery.total}）`">
      <el-button v-if="inspectionInfo.status == 'IN_PROGRESS'" v-hasPermission="'addInspectionTask'" type="primary"
        size="small" :disabled="tableLoading" @click="tapNewTask">新建巡检任务</el-button>
    </PageTitle>
    <div class="fliter fc">
      <div class="fliter-item fcc" :class="{ 'fliter-item-active': listQuery.status === item.key }"
        v-for="(item, index) in statusList" :key="index" @click="changeStatus(item)">
        <svg-icon class="fliter-item-icon" :icon-class="item.icon" />
        <p class="fliter-item-title">{{ `${item.label}(${item.num})` }}</p>
      </div>
    </div>
    <el-form class="filter-line-form" size="small">
      <FormInput placeholder="请输入任务编号/任务名称" v-model="listQuery.keyword" />
      <FormSelect placeholder="请选择巡检周期" v-model="listQuery.cycle" :options="circularList" />
      <el-form-item>
        <el-button :disabled="tableLoading" type="primary" @click="onSearch()">查询</el-button>
        <el-button :disabled="tableLoading" @click="resetData()">重置</el-button>
      </el-form-item>
    </el-form>
    <div class="content-wrap" style="margin-top: 4px;">
      <elf-table style="padding: 16px;" :column-rules="tableRules" :data="taskList" bold-head border align="left"
        :loading="tableLoading">
        <!-- 巡检单编号 -->
        <template slot="orderNo" slot-scope="{row}">
          <el-button type="text" v-if="row.orderNo" @click="tapOrderNo(row)">
            {{ row.orderNo }}
          </el-button>
        </template>
        <!-- 巡检内容 -->
        <template slot="templateName" slot-scope="{row}">
          <el-button type="text" v-if="row.templateName" @click="openTemplateDialog(row)">
            {{ row.templateName }}
          </el-button>
        </template>
        <!-- 任务状态 -->
        <template slot="status" slot-scope="{row}">
          <OrderTag :order-status="inspectionTaskStatusMap[row.status]" size="small" />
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
      <pagination :total="listQuery.total" :pageNo.sync="listQuery.pageNo" :pageSize.sync="listQuery.pageSize"
        @pageChange="queryList" />
    </div>
    <!-- 查看巡检模板 -->
    <TemplateDialog ref="templateDialog" />
  </div>
</template>

<script>
import ApiInspection from '@/apis/inspection'
import { monitorDetailTableRules, inspectionTaskStatusMap } from '@/views/inspectionOrder/inspectionProjects/formdes.js'
import PageTitle from "@/components/pageTitle"
import { FormSelect, FormInput } from "@/components/form"
import OrderTag from "@/views/inspectionOrder/components/orderTag.vue"
import ElfTable from '@/components/elfTable'
import Pagination from '@/components/pagination/index'
import TemplateDialog from "@/views/inspectionOrder/components/templateDialog.vue"
import Utils from '@/utils'
export default {
  name: 'InspectionTaskList',
  props: {
    // 项目详情对象
    inspectionInfo: {
      type: Object,
      default: () => {
        return {}
      }
    },
    //巡检周期列表
    circularList: {
      type: Array,
      default: () => {
        return []
      }
    }
  },
  components: { PageTitle, FormSelect, FormInput, OrderTag, ElfTable, Pagination, TemplateDialog },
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
      tableRules: monitorDetailTableRules,
      taskList: [],//巡检任务列表
      inspectionTaskStatusMap,
    }
  },
  computed: {
    id() {
      return this.$route.query.id
    },
    statusList() {
      return [
        { key: '', label: '全部', num: this.inspectionInfo.taskOrderNum || 0, icon: 'inspectionTask-all' },
        { key: 0, label: '未发布', num: this.inspectionInfo.taskReadyPublishNum || 0, icon: 'inspectionTask-notFinish' },
        { key: 1, label: '进行中', num: this.inspectionInfo.taskReadyCompleteNum || 0, icon: 'inspectionTask-finish' },
        { key: 2, label: '已完成', num: this.inspectionInfo.taskFinishedNum || 0, icon: 'inspectionTask-over' },
      ]
    }
  },
  created() {
    this.queryList()
  },
  methods: {
    //1.1 进场请求 - 查询巡检任务列表/查询服务计划列表
    async queryList() {
      try {
        this.tableLoading = true
        const res = await ApiInspection.getInspectionTaskPage({
          ...this.listQuery,
          maintainId: this.id
        })
        this.listQuery.total = res.total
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
      if (this.listQuery.status === item.key) return false
      this.listQuery.status = item.key
      this.listQuery.pageNo = 1
      this.onSearch()
    },
    //表格操作 - 打开查看模板弹窗
    openTemplateDialog(row) {
      this.$refs.templateDialog.getTaskTemp(row.templateId)
    },
    //新建巡检任务
    tapNewTask() {
      this.$router.push('/inspectionTasks/addInspectionTask?maintainId=' + this.id)
    },
    tapOrderNo(row) {
      const back = location.pathname + location.search
      this.$perHistory.push({
        key: this.$pathKeys.InspectionTaskDetail,
        query: {
          orderNo: row.orderNo,
          orderId: row.id,
          back,
        }
      })
    },
    timeFormat(value) {
      return Utils.timeFormat(value, 'YYYY-MM-DD')
    },
  },
}
</script>
<style lang='scss' scoped>
.inspectionTaskList {
  .fliter {
    margin-bottom: 20px;

    .fliter-item {
      padding: 10px 24px;
      border-radius: 20px;
      background-color: #ffffff;
      border: 1px solid #DBE7FF;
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
        color: #98BCFF;
      }
    }

    .fliter-item-active {
      background-color: #317DFF;
      border: 1px solid #317DFF;

      .fliter-item-title {
        color: #FFFFFF;
      }

      .fliter-item-icon {
        color: #ffffff;
      }
    }
  }
}
</style>