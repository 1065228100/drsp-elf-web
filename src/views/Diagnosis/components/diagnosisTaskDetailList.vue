<template>
  <div class="inspectionTaskList warpBox" style="margin-top: 16px">
    <PageTitle :title="`排查单（${listQuery.total}）`">
      <el-button
        v-hasPermission="'addOrder'"
        v-if="orderDetail.status == 1"
        type="primary"
        size="small"
        :disabled="tableLoading"
        @click="tapNewTask"
        >新建排查工单</el-button
      >
    </PageTitle>
    <div class="fliter fc">
      <div
        class="fliter-item fcc"
        :class="{ 'fliter-item-active': listQuery.status === item.status }"
        v-for="(item, index) in statusList"
        :key="index"
        @click="changeStatus(item)"
      >
        <svg-icon class="fliter-item-icon" :icon-class="item.icon" />
        <p class="fliter-item-title">{{ `${item.statusDesc}(${item.num})` }}</p>
      </div>
    </div>
    <el-form class="filter-line-form" size="small">
      <FormInput v-model="listQuery.orderNo" placeholder="请输入工单号"></FormInput>
      <FormSelect
        v-model="listQuery.engineerIds"
        multiple
        collapseTags
        :options="engineerList"
        placeholder="请选择工程师"
      />
      <FormSelect v-model="listQuery.queryTimeType" :options="filterTimes" :clearable="false" />
      <el-form-item>
        <div class="flex-container">
          <div class="time-value">
            <el-date-picker
              v-model="listQuery.beginTime"
              value-format="yyyy-MM-dd"
              class="short-cell"
              type="date"
              placeholder="开始时间"
            />
            <span style="font-size: 14px; margin: 0 5px">至</span>
            <el-date-picker
              v-model="listQuery.endTime"
              value-format="yyyy-MM-dd"
              class="short-cell"
              type="date"
              placeholder="结束时间"
            />
          </div>
        </div>
      </el-form-item>
      <el-form-item>
        <el-button :disabled="tableLoading" type="primary" @click="selectProvider()">选择网点</el-button>
        <el-button :disabled="tableLoading" type="primary" @click="onSearch()">查询</el-button>
        <el-button :disabled="tableLoading" @click="resetData()">重置</el-button>
      </el-form-item>
    </el-form>
    <div class="content-wrap" style="margin-top: 4px">
      <elf-table
        style="padding: 16px"
        :column-rules="tableRules"
        :data="orderList"
        bold-head
        border
        align="left"
        :loading="tableLoading"
      >
        <!-- 排查单编号 -->
        <template slot="orderNo" slot-scope="scope">
          <el-button type="text" v-if="scope.row.orderNo" @click="tapOrderNo(scope.row)">
            {{ scope.row.orderNo }}
          </el-button>
        </template>
        <!-- 工单状态 -->
        <template slot="status" slot-scope="{ row }">
          <OrderTag :order-status="OrderStatus[row.status]" size="small" />
        </template>
        <!-- 响应状态 -->
        <template slot-scope="scope" slot="responseStatus">
          <p v-if="scope.cell === '超时'" style="color: red">超时</p>
          <p v-else-if="scope.cell === '正常'" style="color: green">正常</p>
          <p v-else>--</p>
        </template>
      </elf-table>
      <pagination
        :total="listQuery.total"
        :pageNo.sync="listQuery.pageNo"
        :pageSize.sync="listQuery.pageSize"
        @pageChange="queryList"
      />
    </div>
    <!-- 选择客户 -->
    <ChooseClient ref="chooseClient" v-model="listQuery.customerIds" @submit="onSearch()"></ChooseClient>
  </div>
</template>

<script>
import Utils from '@/utils'
import { OrderStatus } from '@/config/enums'
import ApiInspection from '@/apis/inspection'
import ApiCustomer from '@/apis/customer'

import PageTitle from '@/components/pageTitle'
import { FormSelect, FormInput } from '@/components/form'
import OrderTag from '@/views/inspectionOrder/components/orderTag.vue'
import ElfTable from '@/components/elfTable'
import Pagination from '@/components/pagination/index'
import ChooseClient from '@/components/customerSelect/chooseClient.vue'
import { diagnosisFilterTimes, taskDiagnosisOrderFormRules } from '@/views/Diagnosis/js/formdes.js'

export default {
  name: 'InspectionOrderList',
  props: {
    // 项目详情对象
    orderDetail: {
      type: Object,
      default: () => {
        return {}
      }
    }
  },
  components: { PageTitle, FormSelect, FormInput, OrderTag, ElfTable, Pagination, ChooseClient },
  data() {
    return {
      tableLoading: false,
      listQuery: {
        pageNo: 1,
        pageSize: 10,
        total: 0,
        orderNo: '',
        providers: [],
        engineerIds: [],
        queryTimeType: 8, //默认是按完工时间
        beginTime: '',
        endTime: '',
        status: '',
        customerIds: [],
        ignoreProvider: true,
        source: 3
      },
      tableRules: taskDiagnosisOrderFormRules,
      orderList: [], //排查任务列表
      statusList: [], //状态筛选列表
      orgTree: [], //服务站树列表
      // engineerList: [],//工程师列表
      filterTimes: diagnosisFilterTimes, //筛顺列表
      OrderStatus
    }
  },
  computed: {
    orderNo() {
      return this.$route.query.orderNo
    },
    maintainPlanId() {
      return this.$route.query.orderId
    },
    // 工程师列表
    engineerList() {
      return (
        (this.orderDetail.engineerList &&
          this.orderDetail.engineerList.map((v) => ({ label: v.name, key: v.userNo }))) ||
        []
      )
    }
  },
  created() {
    this.init()
  },
  methods: {
    //*************** 1.进场请求 ***************
    init() {
      this.queryList()
      this.getInspectionOrderTotal()
      this.getServiceStation()
      // this.getEngineerList()
    },
    //1.1进场请求 - 查询排查任务列表/查询服务计划列表
    async queryList() {
      try {
        this.tableLoading = true
        const parmas = {
          ...this.listQuery,
          taskOrderNo: this.orderNo
        }
        if (parmas.providers) {
          delete parmas.providers
        }
        const res = await ApiInspection.inspectOrderPage(parmas)
        this.listQuery.total = res.total
        const orderList = res.result || []
        orderList.forEach((v) => {
          v.acceptedTimeDesc = Utils.timeFormat(v.acceptedTime, 'YYYY-MM-DD')
          v.finishTimeDesc = Utils.timeFormat(v.finishTime, 'YYYY-MM-DD HH:mm')
          v.approveTimeDesc = Utils.timeFormat(v.approveTime, 'YYYY-MM-DD')
          v.createTimeDesc = Utils.timeFormat(v.createTime, 'YYYY-MM-DD HH:mm')
        })
        this.orderList = orderList
        this.tableLoading = false
        this.$emit('changeTaskNum', this.orderList)
      } catch (err) {
        err.errMsg && this.$message.error(err.errMsg)
        this.tableLoading = false
      }
    },
    //1.2进场请求 - 查询排查任务列表工单统计
    async getInspectionOrderTotal() {
      const res = await ApiInspection.getInspectionOrderTotal({ taskOrderNo: this.orderNo })
      if (res.mergeStatusStat && res.mergeStatusStat.length) {
        const statusList = res.mergeStatusStat
        statusList.unshift({
          num: res.customerNum,
          status: '',
          statusDesc: '全部',
          statusSet: [],
          icon: 'inspectionTask-all'
        })
        statusList[1].icon = 'inspectionTask-notFinish'
        statusList[2].icon = 'inspectionTask-finish'
        statusList[3].icon = 'inspectionTask-over'
        this.statusList = statusList
      }
    },
    //1.3进场请求 - 服务站列表
    async getServiceStation() {
      const res = await ApiCustomer.providerChildTree({})
      this.orgTree = this.getTreeData(res.result)
    },
    //1.3.1进场请求 - 重置服务站列表数据
    getTreeData(data) {
      for (let i = 0; i < data.length; i++) {
        if (data[i].children.length < 1) {
          data[i].children = null
        } else {
          this.getTreeData(data[i].children)
        }
      }
      return data
    },

    //*************** 2.1按钮事件 ***************
    //2.1按钮事件 - 打开选择客户弹窗
    selectProvider() {
      this.$refs.chooseClient.drawerVisible = true
    },
    //2.2按钮事件 - 查询
    onSearch() {
      this.listQuery.pageNo = 1
      this.queryList()
    },
    //2.3按钮事件 - 重置
    resetData() {
      this.listQuery.orderNo = ''
      this.listQuery.providers = []
      this.listQuery.engineerIds = []
      this.listQuery.beginTime = ''
      this.listQuery.endTime = ''
      this.listQuery.status = ''
      this.listQuery.customerIds = []
      this.listQuery.statusSet = []
      this.onSearch()
    },
    //2.4按钮事件 - 改变状态
    changeStatus(item) {
      if (this.listQuery.status === item.status) {
        return
      }
      this.listQuery.status = item.status
      this.listQuery.statusSet = item.statusSet
      this.listQuery.pageNo = 1
      this.queryList()
    },
    //新建排查任务
    tapNewTask() {
      this.$perHistory.push({
        key: this.$pathKeys.DiagnosisOrderCreate,
        query: { maintainPlanId: this.maintainPlanId }
      })
    },
    tapOrderNo(row) {
      const back = location.pathname + location.search
      this.$perHistory.push({
        key: this.$pathKeys.DiagnosisOrderDetail,
        query: {
          orderNo: row.orderNo,
          childOrderId: row.childOrderId,
          back
        }
      })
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
