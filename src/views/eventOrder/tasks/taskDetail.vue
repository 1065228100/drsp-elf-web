<template>
  <div>
    <BackToLastPage ref="backToLastPage" title="巡检任务详情" />
    <div class="oder-detail-page">
      <div class="warpBox" v-loading="loading">
        <PageTitle :title="`任务信息`">
          <template v-if="[0, 1].includes(orderDetail.status)">
            <el-button v-hasPermission="'delete'" size="small" @click="deleteTask">删除</el-button>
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
          <el-descriptions-item label="合同方">{{ orderDetail.customerName }}</el-descriptions-item>
          <el-descriptions-item label="所属客户商" :span="2">{{ orderDetail.customerTenantName }}</el-descriptions-item>
          <el-descriptions-item label="巡检内容">
            <p class="moduleLine-action" @click="$refs.templateDialog.getTaskTemp(orderDetail.templateId)">
              {{ orderDetail.templateName }}
            </p>
          </el-descriptions-item>
          <el-descriptions-item label="巡检范围">
            <p
              class="moduleLine-action"
              @click="$refs.selectInspectRangeDialog.viewInit(orderDetail.customerId, orderDetail.customerIds)"
            >
              查看巡检范围
            </p>
          </el-descriptions-item>
          <el-descriptions-item label="巡检周期" :span="2">{{ orderDetail.cycle }}</el-descriptions-item>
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
            <template v-for="item in btnList">
              <div class="btnList-item" v-if="item.showStatus.includes(orderDetail.status)" @click="handleClick(item)">
                <img :src="require(`@/assets/imgs/inspectionOrder/${item.icon}`)" alt="" />
                <p>{{ item.title }}</p>
              </div>
            </template>
          </div>
        </div>
      </div>
      <!-- 巡检单列表 -->
      <InspectionOrderList ref="inspectionOrderList" :orderDetail="orderDetail"> </InspectionOrderList>
    </div>
    <!-- 编辑巡检任务弹窗 -->
    <EditInspectionTaskDailog ref="editInspectionTaskDailog" @onSuccess="initData()"></EditInspectionTaskDailog>
    <!-- 查看巡检模板 -->
    <TemplateDialog ref="templateDialog" />
    <!--查看巡检范围 -->
    <SelectInspectRangeDialog ref="selectInspectRangeDialog"></SelectInspectRangeDialog>
    <!-- 跟踪流程弹窗 -->
    <FlowInfo ref="flowInfo" :orderNo="orderNo" />
    <!-- 器材清单弹窗 -->
    <EquipmentTableDialog ref="equipmentTableDialog" :orderDetail="orderDetail"></EquipmentTableDialog>
    <!-- 验收信息弹窗 -->
    <EvaluateInfoDialog ref="evaluateInfoDialog"></EvaluateInfoDialog>
  </div>
</template>

<script>
import ApiInspection from '@/apis/inspection'
import BackToLastPage from '@/components/backToLastPage/index'
import PageTitle from '@/components/pageTitle'
import OrderTag from '@/views/inspectionOrder/components/orderTag.vue'
import InspectionOrderList from '@/views/inspectionOrder/inspectionTasks/component/inspectionOrderList.vue'
import EditInspectionTaskDailog from '@/views/inspectionOrder/inspectionTasks/component/editInspectionTaskDailog.vue'
import TemplateDialog from '@/views/inspectionOrder/components/templateDialog.vue'
import SelectInspectRangeDialog from '@/views/inspectionOrder/inspectionTasks/component/selectInspectRangeDialog.vue'
import FlowInfo from '@/views/maintenanceServices/operationRepairOrderDetail/components/components/flowInfo'
import EquipmentTableDialog from '@/views/inspectionOrder/components/equipmentTableDialog.vue'
import EvaluateInfoDialog from '@/views/inspectionOrder/inspectionTasks/component/evaluateInfoDialog.vue'
import { inspectionTaskStatusMap } from './formdes'
export default {
  name: 'MonitorTaskDetail',
  components: {
    BackToLastPage,
    PageTitle,
    OrderTag,
    EditInspectionTaskDailog,
    InspectionOrderList,
    FlowInfo,
    EquipmentTableDialog,
    EvaluateInfoDialog,
    TemplateDialog,
    SelectInspectRangeDialog
  },
  data() {
    return {
      pageLoading: false,
      loading: false,
      orderDetail: {},
      taskStatus: inspectionTaskStatusMap,
      btnList: [
        //巡检任务信息下方的操作按钮列表
        { icon: 'icon_followFlow.png', title: '跟踪流程', handle: 'followFlow', showStatus: [0, 1, 2] },
        { icon: 'icon_report.png', title: '巡检报告', handle: 'viewReport', showStatus: [2] },
        { icon: 'icon_list.png', title: '器材清单', handle: 'viewToolList', showStatus: [2] }
        // { icon: 'icon_comment.png', title: '验收信息', handle: 'getEvaluate', showStatus: [2], },
      ]
    }
  },
  computed: {
    orderNo() {
      return this.$route.query.orderNo
    },
    maintainPlanId() {
      return this.$route.query.orderId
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
    //进场请求 - 获取巡检任务详情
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
        await this.$esConfirm({ content: `确定移除当前巡检任务？` })
        this.pageLoading = true
        await ApiInspection.inspectionTaskRemove({ maintainPlanId: this.maintainPlanId })
        this.pageLoading = false
        this.$message({ type: 'success', message: '删除成功!' })
        this.$router.replace('/inspectionTasks')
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
        this.$refs.editInspectionTaskDailog.init(this.orderDetail)
      } catch (error) {
        err.errMsg && this.$message.error(err.errMsg)
      }
    },
    //2.3任务信息上方操作按钮 - 发布
    async dispatchTask() {
      let instance
      try {
        await this.$esConfirm({ content: `确定发布当前巡检任务？` })
        instance = this.$loading({
          text: '任务发布中，请稍等...',
          background: 'rgba(0, 0, 0, 0.2)'
        })
        await ApiInspection.inspectionTaskPublish({ maintainPlanId: this.orderDetail.id })
        this.$message({ type: 'success', message: '任务发布成功!' })
        this.getOrderDetail()
        this.$refs.inspectionOrderList.init()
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
        await this.$esConfirm({ content: `确定完成当前巡检任务？` })
        instance = this.$loading({
          text: '任务完成中，请稍等...',
          background: 'rgba(0, 0, 0, 0.2)'
        })
        await ApiInspection.inspectionTaskFinish({ maintainPlanId: this.orderDetail.id })
        this.$message({ type: 'success', message: '任务已完成!' })
        this.getOrderDetail()
        this.$refs.inspectionOrderList.init()
        instance && instance.close()
      } catch (err) {
        instance && instance.close()
        err.errMsg && this.$message.error(err.errMsg)
      }
    },

    /// ************** 3.任务信息地步按钮操作  **************
    //3.1项目底部按钮操作 - 映射事件
    handleClick(item) {
      this[item.handle]()
    },
    //3.2任务信息地步按钮操作 - 跟踪流程
    followFlow() {
      this.$refs.flowInfo.initData()
    },
    //3.3任务信息地步按钮操作 - 巡检报告
    viewReport() {
      if (!this.orderDetail.reportUrl) return this.$message.info('该巡检任务暂无巡检报告')
      window.open(this.orderDetail.reportUrl)
    },
    //3.3任务信息地步按钮操作 - 器材清单
    viewToolList() {
      this.$refs.equipmentTableDialog.show = true
    },
    //3.4任务信息地步按钮操作 - 打开验收信息弹窗
    getEvaluate() {
      if (!this.orderDetail.commentInfo) return this.$message.info('该巡检任务暂无验收信息')
      this.$refs.evaluateInfoDialog.show = true
    },
    progressNum() {
      const { orderNum, terminatedNum, finishedNum } = this.orderDetail
      if (orderNum == 0) return 0
      const num = parseFloat((terminatedNum + finishedNum / orderNum).toFixed(2))
      return parseInt(num * 100)
    },
    format(percentage) {
      const { orderNum, terminatedNum, finishedNum } = this.orderDetail
      return `${terminatedNum + finishedNum}/${orderNum}`
    }
  }
}
</script>

<style scoped lang="scss">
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
