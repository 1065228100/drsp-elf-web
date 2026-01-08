<template>
  <div class="order-page-container">
    <BackToLastPage ref="backToLastPage" lastPageUrl="/diagnosisPlan" title="排查项目详情" />
    <div class="inspectionDetail" v-loading="pageLoading">
      <div class="warpBox">
        <PageTitle :title="`项目信息`">
          <template v-if="diagnosisInfo.status == 'IN_PROGRESS'">
            <el-button
              size="small"
              v-if="!diagnosisInfo.taskOrderNum > 0"
              v-hasPermission="'delete'"
              @click="deleteDiagnosisOrder()"
              >删除</el-button
            >
            <el-button
              size="small"
              v-if="!diagnosisInfo.taskOrderNum > 0"
              v-hasPermission="'edit'"
              type="primary"
              @click="openEditInspectionDialog()"
              >编辑</el-button
            >
            <el-button
              v-if="diagnosisInfo.taskFinishedNum == diagnosisInfo.taskOrderNum"
              size="small"
              v-hasPermission="'finish'"
              type="primary"
              @click="pauseInspection()"
              >完成</el-button
            >
          </template>
        </PageTitle>
        <el-descriptions :column="4" border labelClassName="base-info-label" contentClassName="base-info-value">
          <el-descriptions-item label="项目编号">{{ diagnosisInfo.orderNo }}</el-descriptions-item>
          <el-descriptions-item label="项目名称">{{ diagnosisInfo.name }}</el-descriptions-item>
          <el-descriptions-item label="项目状态" :span="2">
            <OrderTag :order-status="diagnosisProcessStatus[diagnosisInfo.status]" size="small" />
          </el-descriptions-item>
          <el-descriptions-item label="下单机构">{{ diagnosisInfo.customerName }}</el-descriptions-item>
          <el-descriptions-item label="所属客户商">{{ diagnosisInfo.customerTenantName }}</el-descriptions-item>
          <el-descriptions-item label="周期类别" :span="2">【{{ diagnosisInfo.frequencyDesc }}】</el-descriptions-item>
          <el-descriptions-item label="项目服务起止日期" :span="4">
            {{ diagnosisInfo.beginTimeDesc }} 至 {{ diagnosisInfo.endTimeDesc }}
          </el-descriptions-item>
          <el-descriptions-item label="排查任务数" :span="4">
            未发布: {{ diagnosisInfo.taskReadyPublishNum }} &nbsp; 进行中:
            {{ diagnosisInfo.taskReadyCompleteNum }} &nbsp; 已完成: {{ diagnosisInfo.taskFinishedNum }}
          </el-descriptions-item>
          <el-descriptions-item label="备注" :span="4">{{ diagnosisInfo.memo || '-' }}</el-descriptions-item>
        </el-descriptions>
        <div style="margin-top: 10px">
          <div class="btnList">
            <div class="btnList-item" v-for="(item, index) in btnList" @click="handleClick(item)" :key="index">
              <img :src="require(`@/assets/imgs/inspectionOrder/${item.icon}`)" alt="" />
              <p>{{ item.title }}</p>
            </div>
          </div>
        </div>
      </div>
      <!-- 排查任务列表 -->
      <DiagnosisPlanDetailList
        ref="diagnosisTaskList"
        :diagnosisInfo="diagnosisInfo"
        :circularList="circularList"
        @changeTaskNum="changeTaskNum"
      >
      </DiagnosisPlanDetailList>
    </div>
    <!-- 跟踪流程弹窗 -->
    <FlowInfo ref="flowInfo" :orderNo="orderNo" :orderEvents="orderEvents" />
    <!-- 编辑项目弹窗 -->
    <EditDiagnosisProject ref="editDiagnosisProjectDailog" @onSuccess="getInspectionDetail" />
  </div>
</template>

<script>
import BackToLastPage from '@/components/backToLastPage/index'
import ApiInspection from '@/apis/inspection'
import PageTitle from '@/components/pageTitle'
import Utils from '@/utils'
import FlowInfo from '@/views/order/publicComponents/flowInfo.vue'
import EditDiagnosisProject from '@/views/Diagnosis/components/dialogs/editDiagnosisProject.vue'
import DiagnosisPlanDetailList from '@/views/Diagnosis/components/diagnosisPlanDetailList.vue'
import OrderTag from '@/views/Diagnosis/components/orderTag.vue'
import ElfTable from '@/components/elfTable/index'
import { diagnosisProcessStatus } from './js/formdes'
export default {
  name: 'DiagnosisPlanDetail',
  components: {
    BackToLastPage,
    PageTitle,
    FlowInfo,
    EditDiagnosisProject,
    DiagnosisPlanDetailList,
    OrderTag,
    ElfTable
  },
  data() {
    return {
      diagnosisInfo: {}, //排查项目详情
      pageLoading: false,
      orderDetailProgressTotal: {},
      circularList: [], //排查周期列表
      taskList: [],
      btnList: [{ icon: 'icon_followFlow.png', title: '跟踪流程', handle: 'followFlow' }],
      diagnosisProcessStatus,
      //排查项目跟踪流程奇怪，需要自己传
      orderEvents: {
        CREATE: { label: '创建项目', key: 'CREATE' },
        EDIT: { label: '编辑项目', key: 'EDIT' },
        FINISH: { label: '完成项目', key: 'FINISH' }
      }
    }
  },
  computed: {
    orderNo() {
      return this.$route.query.orderNo
    },
    id() {
      return this.$route.query.id
    }
  },
  mounted() {
    this.getInspectionDetail()
  },
  methods: {
    /// ************** 进场请求  **************
    //1.1 进场请求 - 初始化接口
    initPage() {
      this.getInspectionDetail()
      this.$refs.diagnosisTaskList.queryList()
    },
    //1.2 进场请求 - 查询排查项目详情
    async getInspectionDetail() {
      this.pageLoading = true
      const data = await ApiInspection.getInspectionDetail({ id: this.id })
      //格式化一些key
      data.beginTimeDesc = Utils.timeFormat(data.beginTime, 'YYYY-MM-DD')
      data.endTimeDesc = Utils.timeFormat(data.endTime, 'YYYY-MM-DD')
      data.time = [data.beginTime, data.endTime]
      if (data.attachmentFiles && data.attachmentFiles.length) {
        data.attachmentFiles.forEach((v) => {
          v.name = v.fileName
          v.url = v.url || v.uri
        })
        data.attachment = data.attachmentFiles
      } else {
        data.attachment = []
        data.attachmentFiles = []
      }
      //获取排查任务列表的排查周期
      this.circularList = []
      const cycles = data.cycles || []
      cycles.forEach((v) => {
        this.circularList.push({ key: v, label: v })
      })
      //end
      this.pageLoading = false
      this.diagnosisInfo = data
    },
    //1.3获取排查任务列表，组件发射过来的事件
    changeTaskNum(e) {
      this.taskList = e
    },

    /// ************** 2.项目顶部按钮操作  **************
    //2.1项目curd按钮操作 - 删除
    async deleteDiagnosisOrder() {
      try {
        if (this.taskList.length) {
          return await this.$esConfirm({ content: `该项目下的任务数不为0，当前不支持此操作!`, showCancelButton: false })
        }
        await this.$esConfirm({ content: `确定删除当前排查项目？` })
        this.pageLoading = true
        await ApiInspection.InspectionProjectRemove({ id: this.id })
        this.pageLoading = false
        this.$message({ type: 'success', message: '删除成功!' })
        this.$router.go(-1)
      } catch (err) {
        this.pageLoading = false
        err.errMsg && this.$message.error(err.errMsg)
      }
    },
    //2.2项目curd按钮操作 - 编辑
    async openEditInspectionDialog() {
      try {
        if (this.taskList.length) {
          return await this.$esConfirm({
            content: `该项目下的任务数不为0，当前不支持此操作！`,
            showCancelButton: false
          })
        }
        this.$refs.editDiagnosisProjectDailog.init(this.diagnosisInfo)
      } catch (err) {
        err.errMsg && this.$message.error(err.errMsg)
      }
    },
    //2.3项目curd按钮操作 - 终止
    async pauseInspection() {
      try {
        const { taskOrderNum, taskFinishedNum } = this.diagnosisInfo
        if (!this.taskList.length) {
          return await this.$esConfirm({ content: `该项目下没有任务，当前不支持此操作！`, showCancelButton: false })
        }
        if (taskOrderNum != taskFinishedNum) {
          return await this.$esConfirm({
            content: `该项目下的任务未全部完成，当前不支持此操作！`,
            showCancelButton: false
          })
        }
        await this.$esConfirm({ content: `确定终止当前排查项目？` })
        this.pageLoading = true
        await ApiInspection.InspectionProjectFinish({ id: this.id })
        this.pageLoading = false
        this.$message({ type: 'success', message: '终止成功!' })
        this.$router.replace('/diagnosisPlan')
      } catch (err) {
        this.pageLoading = false
        err.errMsg && this.$message.error(err.errMsg)
      }
    },

    /// ************** 3.项目底部按钮操作  **************
    //3.1项目底部按钮操作 - 映射事件
    handleClick(item) {
      this[item.handle]()
    },
    //3.2项目底部按钮操作 - 跟踪流程
    followFlow() {
      this.$refs.flowInfo.initData()
    },
    //3.3项目底部按钮操作 - 打开下载弹窗
    downLoadBtn() {
      if (!this.diagnosisInfo.attachmentFiles.length) {
        return this.$message.info('该项目暂无附件')
      }
      this.$refs.filetableDialog.show = true
    }
  }
}
</script>

<style scoped lang="scss">
.inspectionDetail {
  padding-top: 20px;
  height: calc(100vh - 56px);
  overflow-y: auto;
}

.warpBox {
  margin: 0 20px;
}

/deep/ .el-descriptions {
  .el-descriptions-item__label {
    background-color: #f3f8ff;
  }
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
</style>
<style lang="scss">
.order-page-container {
  display: flex;
  flex-direction: column;
}
.inspectionDetail .base-info-label {
  background: #f7f9fc;
  font-weight: 500;
  font-size: 14px;
  color: rgba(34, 34, 34, 0.85) !important;
  /* text-align: center; */
  /* 文字不换行 */
  white-space: nowrap;
  min-width: 150px;
  max-width: 150px;
  width: 10%;
}

.inspectionDetail .base-info-value {
  font-weight: 400;
  font-size: 14px;
  color: rgba(51, 51, 51, 0.9) !important;
  padding-left: 24px;
  width: 20%;
}
</style>
