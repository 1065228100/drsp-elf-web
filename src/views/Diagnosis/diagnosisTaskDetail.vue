<template>
  <div class="order-page-container">
    <BackToLastPage ref="backToLastPage" title="排查任务详情" :lastPageUrl="backUrl" />
    <div class="oder-detail-page">
      <div class="warpBox" v-loading="loading">
        <PageTitle :title="`任务信息`">
          <template v-if="[0, 1].includes(orderDetail.status)">
            <el-button v-hasPermission="'delete'" v-if="orderDetail.status === 0" size="small" @click="deleteTask"
              >删除</el-button
            >
            <el-button
              v-hasPermission="'edit'"
              v-if="orderDetail.status === 0"
              size="small"
              type="primary"
              @click="editTask"
              >编辑</el-button
            >
            <el-button
              v-hasPermission="'publish'"
              v-if="orderDetail.status === 0"
              size="small"
              type="primary"
              @click="dispatchTask"
              >发布</el-button
            >
            <el-button
              v-hasPermission="'finish'"
              v-if="orderDetail.status === 1"
              size="small"
              type="primary"
              @click="finishTask"
              >完成</el-button
            >
          </template>
        </PageTitle>
        <el-descriptions :column="4" border>
          <el-descriptions-item label="任务编号">{{ orderDetail.orderNo }}</el-descriptions-item>
          <el-descriptions-item label="任务名称">{{ orderDetail.taskName }}</el-descriptions-item>
          <el-descriptions-item label="任务状态" :span="2">
            <OrderTag :order-status="taskStatus[orderDetail.status]" size="small" />
          </el-descriptions-item>
          <el-descriptions-item label="项目名称">{{ orderDetail.maintainName }}</el-descriptions-item>
          <el-descriptions-item label="下单机构">{{ orderDetail.customerName }}</el-descriptions-item>
          <el-descriptions-item label="所属客户商" :span="2">{{ orderDetail.customerTenantName }}</el-descriptions-item>
          <el-descriptions-item label="排查范围">
            <p
              class="moduleLine-action"
              @click="$refs.selectDiagnosisRangeDialog.viewInit(orderDetail.customerId, orderDetail.customerIds)"
            >
              查看排查范围
            </p>
          </el-descriptions-item>
          <el-descriptions-item label="排查周期">{{ orderDetail.cycle }}</el-descriptions-item>
          <el-descriptions-item label="负责站点" :span="2">{{ orderDetail.providerName }}</el-descriptions-item>
          <el-descriptions-item label="任务服务起止日期" :span="2">
            {{ orderDetail.startTimeDesc }} 至 {{ orderDetail.endTimeDesc }}
          </el-descriptions-item>
          <el-descriptions-item label="任务进度" :span="4">
            <p v-if="orderDetail.orderNum" style="width: 200px">
              <el-progress
                :format="format"
                :percentage="progressNum()"
                :color="progressNum() < 50 ? 'grey' : '#67c23a'"
              />
            </p>
            <p v-else>--</p>
          </el-descriptions-item>
        </el-descriptions>
        <div style="margin-top: 10px">
          <div class="btnList">
            <template>
              <div v-for="(item, index) in btnList" :key="index">
                <div
                  class="btnList-item"
                  v-if="item.showStatus.includes(orderDetail.status)"
                  @click="handleClick(item)"
                >
                  <img :src="require(`@/assets/imgs/inspectionOrder/${item.icon}`)" alt="" />
                  <p>{{ item.title }}</p>
                </div>
              </div>
            </template>
          </div>
        </div>
      </div>
      <!-- 排查单列表 -->
      <DiagnosisTaskDetailList ref="diagnosisTaskDetailList" :orderDetail="orderDetail"> </DiagnosisTaskDetailList>
    </div>
    <!-- 编辑排查任务弹窗 -->
    <EditDiagnosisTaskDailog ref="editDiagnosisTaskDailog" @onSuccess="initData()"></EditDiagnosisTaskDailog>
    <!--查看排查范围 -->
    <SelectDiagnosisRangeDialog ref="selectDiagnosisRangeDialog"></SelectDiagnosisRangeDialog>
    <!-- 跟踪流程弹窗 -->
    <FlowInfo ref="flowInfo" :orderNo="orderNo" :orderEvents="orderEvents" />
  </div>
</template>

<script>
import ApiInspection from '@/apis/inspection'
import BackToLastPage from '@/components/backToLastPage/index'
import PageTitle from '@/components/pageTitle'
import OrderTag from '@/views/Diagnosis/components/orderTag.vue'
import DiagnosisTaskDetailList from '@/views/Diagnosis/components/diagnosisTaskDetailList.vue'
import EditDiagnosisTaskDailog from '@/views/Diagnosis/components/dialogs/editDiagnosisTaskDailog.vue'
import SelectDiagnosisRangeDialog from '@/views/Diagnosis/components/dialogs/selectDiagnosisRangeDialog.vue'
import FlowInfo from '@/views/order/publicComponents/flowInfo.vue'
import { diagnosisTaskStatusMap } from '@/views/Diagnosis/js/formdes.js'

export default {
  name: 'DiagnosisTaskDetail',
  components: {
    BackToLastPage,
    PageTitle,
    OrderTag,
    EditDiagnosisTaskDailog,
    DiagnosisTaskDetailList,
    FlowInfo,
    SelectDiagnosisRangeDialog
  },
  data() {
    return {
      pageLoading: false,
      loading: false,
      orderDetail: {},
      taskStatus: diagnosisTaskStatusMap,
      btnList: [
        //排查任务信息下方的操作按钮列表
        { icon: 'icon_followFlow.png', title: '跟踪流程', handle: 'followFlow', showStatus: [0, 1, 2] }
      ],
      //排查任务跟踪流程奇怪，需要自己传
      orderEvents: {
        CREATE: { label: '创建任务', key: 'CREATE' },
        EDIT: { label: '编辑任务', key: 'EDIT' },
        PUBLISH: { label: '发布任务', key: 'PUBLISH' },
        FINISH: { label: '完成任务', key: 'FINISH' }
      }
    }
  },
  computed: {
    orderNo() {
      return this.$route.query.orderNo
    },
    maintainPlanId() {
      return this.$route.query.orderId
    },
    backUrl() {
      return this.$route.query.back || '/diagnosisTask'
    }
  },
  mounted() {
    this.initData()
  },
  methods: {
    //*************** 1.进场请求 ***************
    //进场请求 - 初始化各个请求
    async initData() {
      this.getOrderDetail()
    },
    //进场请求 - 获取排查任务详情
    async getOrderDetail() {
      try {
        this.loading = true
        const res = await ApiInspection.getInspectionTaskDetail({ maintainPlanId: this.maintainPlanId })
        this.loading = false
        this.orderDetail = res
      } catch (err) {
        this.$log.error(err)
        this.loading = false
        err.errMsg && this.$message.error(err.errMsg)
      }
    },

    //*************** 2.任务信息上方操作按钮 ***************
    //2.1任务信息上方操作按钮 - 删除
    async deleteTask() {
      try {
        const { terminatedNum, orderNum } = this.orderDetail
        if (terminatedNum !== orderNum) {
          return await this.$esConfirm({ content: `该任务下具有有效工单，当前不支持此操作！`, showCancelButton: false })
        }
        await this.$esConfirm({ content: `确定移除当前排查任务？` })
        this.pageLoading = true
        await ApiInspection.inspectionTaskRemove({ maintainPlanId: this.maintainPlanId })
        this.pageLoading = false
        this.$message({ type: 'success', message: '删除成功!' })
        this.$router.go(-1)
      } catch (error) {
        this.pageLoading = false
        error.errMsg && this.$message.error(error.errMsg)
      }
    },
    //2.2任务信息上方操作按钮 - 编辑
    async editTask() {
      try {
        const { terminatedNum, orderNum } = this.orderDetail
        if (terminatedNum !== orderNum) {
          return await this.$esConfirm({ content: `该任务下具有有效工单，当前不支持此操作！`, showCancelButton: false })
        }
        this.$refs.editDiagnosisTaskDailog.init(this.orderDetail)
      } catch (error) {
        error.errMsg && this.$message.error(error.errMsg)
      }
    },
    //2.3任务信息上方操作按钮 - 发布
    async dispatchTask() {
      let instance
      try {
        await this.$esConfirm({ content: `确定发布当前排查任务？` })
        instance = this.$loading({
          text: '任务发布中，请稍等...',
          background: 'rgba(0, 0, 0, 0.2)'
        })
        await ApiInspection.inspectionTaskPublish({ maintainPlanId: this.orderDetail.id })
        this.$message({ type: 'success', message: '任务发布成功!' })
        this.getOrderDetail()
        this.$refs.diagnosisTaskDetailList.init()
        instance && instance.close()
      } catch (err) {
        instance && instance.close()
        err.errMsg && this.$message.error(err.errMsg)
      }
    },
    //2.4任务信息上方操作按钮 - 完成
    async finishTask() {
      let instance
      try {
        const { terminatedNum, finishedNum, orderNum } = this.orderDetail
        const isAllFinish = finishedNum + terminatedNum === orderNum
        if (!isAllFinish) {
          return await this.$esConfirm({
            content: `该任务下具有未完成工单，当前不支持此操作！`,
            showCancelButton: false
          })
        }
        await this.$esConfirm({ content: `确定完成当前排查任务？` })
        instance = this.$loading({
          text: '任务完成中，请稍等...',
          background: 'rgba(0, 0, 0, 0.2)'
        })
        await ApiInspection.inspectionTaskFinish({ maintainPlanId: this.orderDetail.id })
        this.$message({ type: 'success', message: '任务已完成!' })
        this.getOrderDetail()
        this.$refs.iagnosisTaskDetailList.init()
        instance && instance.close()
      } catch (err) {
        instance && instance.close()
        err.errMsg && this.$message.error(err.errMsg)
      }
    },

    //3.1项目底部按钮操作 - 映射事件
    handleClick(item) {
      this[item.handle]()
    },
    //3.2任务信息地步按钮操作 - 跟踪流程
    followFlow() {
      this.$refs.flowInfo.initData()
    },

    progressNum() {
      const { orderNum, terminatedNum, finishedNum } = this.orderDetail
      if (orderNum == 0) {
        return 0
      }
      const num = parseFloat(((terminatedNum + finishedNum) / orderNum).toFixed(2))
      return parseInt(num * 100)
    },
    format() {
      const { orderNum, terminatedNum, finishedNum } = this.orderDetail
      return `${terminatedNum + finishedNum}/${orderNum}`
    }
  }
}
</script>

<style scoped lang="scss">
.order-page-container {
  display: flex;
  flex-direction: column;
}
.oder-detail-page {
  padding: 20px;
  height: calc(100vh - 56px);
  overflow-y: auto;

  .module {
    background-color: #fff;
    position: relative;
    border-radius: 5px;
  }

  .moduleLine-action {
    color: #317dff;
    cursor: pointer;
  }

  .btnList {
    display: flex;

    .btnList-item {
      padding: 8px;
      background-color: #ffffff;
      border-radius: 6px;
      display: flex;
      margin-right: 8px;
      cursor: pointer;

      img {
        width: 18px;
        height: 18px;
      }

      p {
        padding-left: 4px;
        font-size: 14px;
        color: #404755;
        line-height: 20px;
      }

      &:hover {
        background-color: #f0f4fa;

        p {
          color: #317dff;
        }
      }
    }
  }
}
</style>
