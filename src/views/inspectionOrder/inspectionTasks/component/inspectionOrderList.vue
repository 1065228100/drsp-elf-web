<!--
 * @Descripttion: 巡检项目详情内部的巡检任务列表
 * @Author: hehua
 * @Date: 2024-06-19 13:23:47
 * @LastEditors: hehua
 * @LastEditTime: 2024-07-23 15:37:53
-->
<template>
  <div class="inspectionTaskList warpBox" style="margin-top: 16px">
    <PageTitle :title="`巡检单（${listQuery.total}）`">
      <el-button
        v-hasPermission="'addInspectionOrder'"
        v-if="orderDetail.status == 1"
        type="primary"
        size="small"
        :disabled="tableLoading"
        @click="tapNewTask"
        >新建巡检单</el-button
      >
      <el-button
        v-hasPermission="'addInspectionOrder'"
        v-if="orderDetail.status == 1"
        type="danger"
        size="small"
        :disabled="tableLoading || selectedOrders.length === 0"
        @click="handleBatchClose"
        >批量关单（{{ selectedOrders.length }}）</el-button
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
    <div class="content-wrap" style="margin-top: 4px; padding: 16px">
      <el-table
        ref="orderTable"
        :data="orderList"
        border
        :loading="tableLoading"
        @selection-change="handleSelectionChange"
      >
        <!-- 选择列 -->
        <el-table-column type="selection" width="55" fixed="left" :selectable="checkSelectable" />
        <!-- 巡检单编号 -->
        <el-table-column label="巡检单号" prop="orderNo" width="180" fixed="left">
          <template slot-scope="scope">
            <el-button type="text" v-if="scope.row.orderNo" @click="tapOrderNo(scope.row)">
              {{ scope.row.orderNo }}
            </el-button>
          </template>
        </el-table-column>
        <!-- 服务站点 -->
        <el-table-column label="服务站点" prop="providerName" width="200" show-overflow-tooltip />
        <!-- 工程师 -->
        <el-table-column label="工程师" prop="engineerNames" width="200" />
        <!-- 网点名称 -->
        <el-table-column label="网点名称" prop="childCustomerName" width="200" show-overflow-tooltip />
        <!-- 工单状态 -->
        <el-table-column label="工单状态" prop="status" width="120">
          <template slot-scope="{ row }">
            <OrderTag :order-status="OrderStatus[row.status]" size="small" />
          </template>
        </el-table-column>
        <!-- 响应状态 -->
        <el-table-column label="响应状态" prop="responseStatus" width="120">
          <template slot-scope="scope">
            <p v-if="scope.row.responseStatus === '超时'" style="color: red">超时</p>
            <p v-else-if="scope.row.responseStatus === '正常'" style="color: green">正常</p>
            <p v-else>--</p>
          </template>
        </el-table-column>
        <!-- 响应处理人 -->
        <el-table-column label="响应处理人" prop="responseHandleUserNames" width="160" />
        <!-- 任务名称 -->
        <el-table-column label="任务名称" prop="taskName" width="200" />
        <!-- 接单时间 -->
        <el-table-column label="接单时间" prop="acceptedTimeDesc" width="160" />
        <!-- 完工时间 -->
        <el-table-column label="完工时间" prop="finishTimeDesc" width="160" />
        <!-- 审核时间 -->
        <el-table-column label="审核时间" prop="approveTimeDesc" width="160" />
        <!-- 创建时间 -->
        <el-table-column label="创建时间" prop="createTimeDesc" width="160" />
      </el-table>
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
import ApiOrder from '@/apis/order'
import PageTitle from '@/components/pageTitle'
import { FormSelect, FormInput } from '@/components/form'
import OrderTag from '@/views/inspectionOrder/components/orderTag.vue'
import Pagination from '@/components/pagination/index'
import ChooseClient from '@/components/customerSelect/chooseClient.vue'
import { inspectionFilterTimes } from '@/views/inspectionOrder/inspectionOrder/formdes.js'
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
  components: { PageTitle, FormSelect, FormInput, OrderTag, Pagination, ChooseClient },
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
        ignoreProvider: true
      },
      orderList: [], //巡检任务列表
      statusList: [], //状态筛选列表
      orgTree: [], //服务站树列表
      // engineerList: [],//工程师列表
      filterTimes: inspectionFilterTimes, //筛顺列表
      OrderStatus,
      selectedOrders: [] // 选中的订单列表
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
    //1.1进场请求 - 查询巡检任务列表/查询服务计划列表
    async queryList() {
      try {
        this.tableLoading = true
        const parmas = {
          ...this.listQuery,
          taskOrderNo: this.orderNo
        }
        if (parmas.providers) delete parmas.providers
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
    //1.2进场请求 - 查询巡检任务列表工单统计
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
    //1.4进场请求 - 根据服务站选择，获取工程师列表
    // async getEngineerList() {
    //   const res = await ApiOrder.orderEngineers({ orderNo: this.orderNo })
    //   const engineerList = res.result || []
    //   this.engineerList = engineerList.map(v => ({ label: v.name, key: v.userNo }))
    // },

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
      if (this.listQuery.status === item.status) return false
      this.listQuery.status = item.status
      this.listQuery.statusSet = item.statusSet
      this.listQuery.pageNo = 1
      this.queryList()
    },
    //新建巡检任务
    tapNewTask() {
      this.$router.push('/inspectionOrder/addInspectionOrder?maintainPlanId=' + this.maintainPlanId)
    },
    tapOrderNo(row) {
      const back = location.pathname + location.search
      this.$perHistory.push({
        key: this.$pathKeys.InspectionOrderDetail,
        query: {
          orderNo: row.orderNo,
          childOrderId: row.childOrderId,
          back
        }
      })
    },
    // 判断行是否可选择
    checkSelectable(row) {
      // 可以被选择的状态集合: READY_REPLY、READY_DISPATCH、READY_ACCEPT、READY_TO_GO
      const selectableStatus = ['READY_REPLY', 'READY_DISPATCH', 'READY_ACCEPT', 'READY_TO_GO']
      return selectableStatus.includes(row.status)
    },
    // 处理选择变化
    handleSelectionChange(selection) {
      this.selectedOrders = selection
    },
    // 批量关单
    async handleBatchClose() {
      if (this.selectedOrders.length === 0) {
        this.$message.warning('请先选择需要关单的巡检单')
        return
      }

      try {
        const memo = await this.$esPrompt({
          content: `是否选中的 ${this.selectedOrders.length} 个巡检单？`,
          title: '提示',
          inputName: '',
          rules: { value: [{ required: true, message: '原因不能为空', trigger: 'blur' }] },
          maxlength: 120,
          labelWidth: '0px',
          inputType: 'textarea',
          placeholder: '请输入取消原因',
          isShowCustomizeTitle: true
        })
        const orderNos = this.selectedOrders.map((item) => item.orderNo)
        await ApiOrder.orderCloseBatch({ orderNos, memo })

        this.$message.success('批量关单成功')

        // 清空选择
        this.selectedOrders = []
        if (this.$refs.orderTable) {
          this.$refs.orderTable.clearSelection()
        }

        // 刷新列表和统计
        this.queryList()
        this.getInspectionOrderTotal()
      } catch (err) {
        err.errMsg && this.$message.error(err.errMsg)
      }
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
