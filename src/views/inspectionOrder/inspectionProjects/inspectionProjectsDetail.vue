<template>
  <div>
    <BackToLastPage ref="backToLastPage" lastPageUrl="/inspectionProjects" title="项目详情" />
    <div class="inspectionDetail" v-loading="pageLoading">
      <div class="warpBox">
        <PageTitle :title="`项目信息`">
          <template v-if="inspectionInfo.status == 'IN_PROGRESS'">
            <el-button
              size="small"
              v-if="!inspectionInfo.taskOrderNum > 0"
              v-hasPermission="'delete'"
              @click="deleteInspectionOrder()"
              >删除</el-button
            >
            <el-button
              size="small"
              v-if="!inspectionInfo.taskOrderNum > 0"
              v-hasPermission="'edit'"
              type="primary"
              @click="openEditInspectionDialog()"
              >编辑</el-button
            >
            <el-button
              v-if="inspectionInfo.taskFinishedNum == inspectionInfo.taskOrderNum"
              size="small"
              v-hasPermission="'finish'"
              type="primary"
              @click="pauseInspection()"
              >完成</el-button
            >
          </template>
        </PageTitle>
        <el-descriptions :column="4" border labelClassName="base-info-label" contentClassName="base-info-value">
          <el-descriptions-item label="项目编号">{{ inspectionInfo.orderNo }}</el-descriptions-item>
          <el-descriptions-item label="项目名称">{{ inspectionInfo.name }}</el-descriptions-item>
          <el-descriptions-item label="项目状态" :span="2">
            <OrderTag :order-status="monitorProcessStatus[inspectionInfo.status]" size="small" />
          </el-descriptions-item>
          <el-descriptions-item label="合同方">{{ inspectionInfo.customerName }}</el-descriptions-item>
          <el-descriptions-item label="所属客户商">{{ inspectionInfo.customerTenantName }}</el-descriptions-item>
          <el-descriptions-item label="巡检类型" :span="2">【{{ inspectionInfo.frequencyDesc }}】</el-descriptions-item>
          <el-descriptions-item label="项目服务起止日期" :span="4">
            {{ inspectionInfo.beginTimeDesc }} 至 {{ inspectionInfo.endTimeDesc }}
          </el-descriptions-item>
          <el-descriptions-item label="巡检任务数" :span="4">
            未发布: {{ inspectionInfo.taskReadyPublishNum }} &nbsp; 进行中:
            {{ inspectionInfo.taskReadyCompleteNum }} &nbsp; 已完成: {{ inspectionInfo.taskFinishedNum }}
          </el-descriptions-item>
          <el-descriptions-item label="备注" :span="4">{{ inspectionInfo.memo || '-' }}</el-descriptions-item>
        </el-descriptions>
        <div style="margin-top: 10px">
          <div class="btnList">
            <div class="btnList-item" v-for="item in btnList" @click="handleClick(item)">
              <img :src="require(`@/assets/imgs/inspectionOrder/${item.icon}`)" alt="" />
              <p>{{ item.title }}</p>
            </div>
          </div>
        </div>
      </div>
      <!-- 巡检任务列表 -->
      <InspectionTaskList
        ref="inspectionTaskList"
        :inspectionInfo="inspectionInfo"
        :circularList="circularList"
        @changeTaskNum="changeTaskNum"
      >
      </InspectionTaskList>
    </div>
    <!-- 文件下载弹窗 -->
    <FileTableDialog ref="filetableDialog" :attachmentFiles="inspectionInfo.attachmentFiles"></FileTableDialog>
    <!-- 跟踪流程弹窗 -->
    <FlowInfo ref="flowInfo" :orderNo="orderNo" :orderEvents="orderEvents" />
    <!-- 编辑项目弹窗 -->
    <EditInspectionProjectDailog ref="editInspectionProjectDailog" @onSuccess="getInspectionDetail" />
  </div>
</template>

<script>
import BackToLastPage from '@/components/backToLastPage/index'
import ApiInspection from '@/apis/inspection'
import PageTitle from '@/components/pageTitle'
import Utils from '@/utils'
import FileTableDialog from '@/views/order/publicComponents/fileTableDialog/index.vue'
import FlowInfo from '@/views/order/publicComponents/flowInfo.vue'
import EditInspectionProjectDailog from '@/views/inspectionOrder/inspectionProjects/component/editInspectionProjectDailog.vue'
import InspectionTaskList from '@/views/inspectionOrder/inspectionProjects/component/inspectionTaskList.vue'
import OrderTag from '@/views/inspectionOrder/components/orderTag.vue'
import ElfTable from '@/components/elfTable/index'
import { monitorProcessStatus } from './formdes'
export default {
  name: 'inspectionDetail',
  components: {
    BackToLastPage,
    PageTitle,
    FileTableDialog,
    FlowInfo,
    EditInspectionProjectDailog,
    InspectionTaskList,
    OrderTag,
    ElfTable
  },
  data() {
    return {
      inspectionInfo: {}, //巡检项目详情
      pageLoading: false,
      orderDetailProgressTotal: {},
      circularList: [], //巡检周期列表
      taskList: [],
      btnList: [
        { icon: 'icon_followFlow.png', title: '跟踪流程', handle: 'followFlow' },
        { icon: 'icon_file.png', title: '下载附件', handle: 'downLoadBtn' }
      ],
      monitorProcessStatus,
      //巡检项目跟踪流程奇怪，需要自己传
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
      this.$refs.inspectionTaskList.queryList()
    },
    //1.2 进场请求 - 查询巡检项目详情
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
      //获取巡检任务列表的巡检周期
      this.circularList = []
      const cycles = data.cycles || []
      cycles.forEach((v) => {
        this.circularList.push({ key: v, label: v })
      })
      //end
      this.pageLoading = false
      this.inspectionInfo = data
    },
    //1.3获取巡检任务列表，组件发射过来的事件
    changeTaskNum(e) {
      this.taskList = e
    },

    /// ************** 2.项目顶部按钮操作  **************
    //2.1项目curd按钮操作 - 删除
    async deleteInspectionOrder() {
      try {
        if (this.taskList.length) {
          return await this.$esConfirm({ content: `该项目下的任务数不为0，当前不支持此操作!`, showCancelButton: false })
        }
        await this.$esConfirm({ content: `确定删除当前巡检项目？` })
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
        this.$refs.editInspectionProjectDailog.init(this.inspectionInfo)
      } catch (err) {
        err.errMsg && this.$message.error(err.errMsg)
      }
    },
    //2.3项目curd按钮操作 - 终止
    async pauseInspection() {
      try {
        const { taskOrderNum, taskFinishedNum } = this.inspectionInfo
        if (!this.taskList.length) {
          return await this.$esConfirm({ content: `该项目下没有任务，当前不支持此操作！`, showCancelButton: false })
        }
        if (taskOrderNum != taskFinishedNum) {
          return await this.$esConfirm({
            content: `该项目下的任务未全部完成，当前不支持此操作！`,
            showCancelButton: false
          })
        }
        await this.$esConfirm({ content: `确定终止当前巡检项目？` })
        this.pageLoading = true
        await ApiInspection.InspectionProjectFinish({ id: this.id })
        this.pageLoading = false
        this.$message({ type: 'success', message: '终止成功!' })
        this.$router.replace('/inspectionProjects')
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
      if (!this.inspectionInfo.attachmentFiles.length) {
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
