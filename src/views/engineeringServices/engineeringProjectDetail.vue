<!-- 工程服务-工程项目详情 -->
<template>
  <div>
    <BackToLastPage ref="backToLastPage" title="工程详情" :lastPageUrl="lastPageUrl" />
    <div
      class="app-container main-page monitor-process-page contentSetting engineering-detail-wrap"
      v-loading="pageLoading"
    >
      <!-- 基础信息 -->
      <div class="base-info-wrap">
        <div class="base-info-top">
          <div class="base-info-left">
            <div class="title">{{ orderDetailBase.name }}</div>
            <!-- 显示工程状态《进行中/待审核...》 -->
            <order-tag
              class="orderStatus"
              v-if="customerOrderStatusConfig"
              :order-status="customerOrderStatusConfig"
              size="small"
            />
            <!-- <order-tag v-if="orderStatusConfig" style="position: relative; top: -3px; left: 10px"
            :order-status="orderStatusConfig" size="small" /> -->
            <!-- 工程当前步骤《工程设计/施工交付...》 -->
            <!-- <el-select v-model="projectStageId" placeholder="请选择工程阶段" size="small" @change="changeProjectStep">
              <el-option v-for="item in stageTypeList" :key="item.key" :label="item.label" :value="item.key">
              </el-option>
            </el-select> -->
            <span>当前阶段：{{ orderDetailBase.projectStageName }}</span>
          </div>
          <div class="base-info-right">
            <!-- 2.8.7-预览下载 -->
            <el-button
              v-hasPermission="'previewOrder'"
              v-if="previewOrder"
              type="primary"
              size="small"
              @click="previewOrderFn"
              >预览下载</el-button
            >
            <el-button
              type="primary"
              size="small"
              @click="showComment"
              v-hasPermission="'evaluate'"
              v-if="orderDetailBase.customerOrderStatus === 'READY_COMMENT'"
              >验收</el-button
            >
            <!-- 2.8.7-预览下载 -->
          </div>
        </div>
        <div class="base-info-bot">
          <el-descriptions border :column="3" labelClassName="base-info-label" contentClassName="base-info-value">
            <el-descriptions-item label="工程编号">{{ orderDetailBase.orderNo || '--' }}</el-descriptions-item>
            <el-descriptions-item label="工程类型">{{ orderDetailBase.projectTypeName || '--' }}</el-descriptions-item>
            <el-descriptions-item label="工程负责人">{{
              orderDetailBase.projectOwnerUserNames || '--'
            }}</el-descriptions-item>
            <el-descriptions-item label="服务商">{{ orderDetailBase.tenantName || '--' }}</el-descriptions-item>
            <el-descriptions-item label="合同方">{{
              orderDetailBase.contractCustomerName || '--'
            }}</el-descriptions-item>
            <el-descriptions-item label="计划时间"
              >{{ orderDetailBase.startTimeDesc || '-' }} 至
              {{ orderDetailBase.endTimeDesc || '-' }}</el-descriptions-item
            >
            <el-descriptions-item label="网点名称">{{ orderDetailBase.customerName || '--' }}</el-descriptions-item>
            <!-- 新增 -->
            <el-descriptions-item label="联系人">{{ orderDetailBase.contact || '--' }}</el-descriptions-item>
            <el-descriptions-item label="联系电话">{{ orderDetailBase.contactTel || '--' }}</el-descriptions-item>
            <!-- 新增 -->
            <el-descriptions-item label="站点名称">{{ orderDetailBase.providerName || '--' }}</el-descriptions-item>
            <el-descriptions-item label="站点负责人">{{ orderDetailBase.ownerUserName || '--' }}</el-descriptions-item>
            <!-- 新增 -->
            <el-descriptions-item label="负责人电话">{{ orderDetailBase.ownerUserTel || '--' }}</el-descriptions-item>
            <!-- 新增 -->
            <el-descriptions-item label="备注" :span="3">{{ orderDetailBase.memo || '--' }}</el-descriptions-item>
          </el-descriptions>
        </div>
        <!-- 编辑弹窗 -->
        <EditEngineeringDialog
          :parentFormParams="formParams"
          @closeDialog="closeDialog"
          @success="editSuccess"
          :dialogVisible="dialogVisible"
        >
        </EditEngineeringDialog>
      </div>
      <!-- 其他信息 -->
      <div class="other-info-wrap">
        <div class="other-info-top">
          <div class="other-info-left module-title-wrap">
            <div
              @click="changeOtherInfo(index, item.label)"
              v-for="(item, index) in otherInfoModuleList"
              :key="index"
              v-show="item.showSteps.includes(orderDetailBase.customerOrderStatus)"
              :class="[otherInfoActive == index ? 'active' : '', 'module-title']"
              :style="{ width: item.label == '器材合并清单' ? '134px' : '110px' }"
            >
              <img :src="`/static/imgs/engineerOrder/${item.imgPath}@2x.png`" class="img" />
              <span class="text">{{ item.label }}</span>
            </div>
          </div>
          <div class="other-info-right">
            <el-button class="text" size="medium" type="text" @click="$refs.flowInfo.initData()">跟踪流程</el-button>
          </div>
        </div>
        <div class="other-info-bot">
          <!-- 阶段视图-进度 -->
          <div class="progress-info-wrap" v-show="otherInfoActiveName == '阶段视图'">
            <div class="progress-info-item" v-for="(item, index) in progressList" :key="index">
              <div class="left-info">
                <div class="left-top-info">
                  <span class="left-text">{{ item.finishedOrderNum + item.terminatedOrderNum || '0' }}</span>
                  <span class="right-text">/{{ item.total || '0' }}</span>
                </div>
                <div class="left-bot-info">{{ item.stageName || '--' }}</div>
              </div>
              <div class="right-info">
                <el-progress
                  stroke-linecap="butt"
                  :color="getColor(percentage(item))"
                  :text-color="getColor(percentage(item))"
                  :width="68"
                  :stroke-width="6"
                  type="circle"
                  :percentage="percentage(item)"
                ></el-progress>
              </div>
            </div>
          </div>
          <!-- 器材清单 -->
          <equipmentTable :orderDetail="orderDetailBase" v-show="otherInfoActiveName == '器材清单'"></equipmentTable>
          <!-- 合并器材清单 -->
          <equipmentTableMerge
            :customerQueryFlag="true"
            :orderNo="orderDetailBase.orderNo"
            v-show="otherInfoActiveName == '器材合并清单'"
          >
          </equipmentTableMerge>
          <!-- 附件信息 -->
          <fileTable :attachmentFiles="attachmentFiles" v-show="otherInfoActiveName == '附件信息'"></fileTable>
          <!-- 完成信息 -->
          <overInfo :finishInfo="finishInfo" v-show="otherInfoActiveName == '完成信息'"></overInfo>
          <!-- 工单占比环形图 -->
          <div class="chart-wrap" v-show="otherInfoActiveName == '工单占比'">
            <div v-show="engineerList && engineerList.length" ref="huanChart" style="width: 800px; height: 400px"></div>
            <div v-show="!engineerList || engineerList.length == 0" class="no-data">暂无数据</div>
          </div>
        </div>
      </div>

      <childOrder
        :customerQueryFlag="true"
        :projectTypeId="orderDetailBase.projectTypeId"
        :id="orderDetailBase.id"
        :status="orderDetailBase.status"
      ></childOrder>
      <!-- 验收信息 -->
      <EvaluateInfo v-if="showEvaluateInfo" :orderDetail="orderDetailBase" />
      <!-- 跟踪流程 -->
      <!-- 跟踪流程弹窗 -->
      <FlowInfo ref="flowInfo" :orderNo="orderNo" :orderEvents="orderEvents" />
      <!-- 编辑项目弹窗 -->

      <!-- 工程项目预览 -->
      <engineering-preview-detail
        :customerQueryFlag="true"
        v-if="previewVisible"
        :orderNo="orderNo"
        :visible.sync="previewVisible"
      />
      <!-- 工程项目预览 -->
      <!-- 验收 -->
      <rate-dialog @success="getOrderDetail" :orderNo="orderNo" :dialogVisible.sync="rateDialogVisible" />
      <!-- 验收 -->
    </div>
  </div>
</template>
<script>
import EvaluateInfo from '@/views/order/publicComponents/evaluateInfo.vue'
import RateDialog from '@/views/maintenanceServices/operationRepairOrderDetail/components/components/RateDialog.vue'

import OrderTag from '@/views/engineeringDelivery/components/orderTag.vue'
import { newEngineeringParentStatus } from '@/config/enums'
import ApiBaseConfig from '@/apis/engineeringDelivery/engineeringBaseConfig'
import EditEngineeringDialog from '@/views/engineeringDelivery/allEngineering/components/EditEngineeringDialog.vue'
import ApiEngineering from '@/apis/engineering'
import allEngineering from '@/apis/engineeringDelivery'
import FlowInfo from '@/views/order/publicComponents/flowInfo.vue'
import { getHuanOptions } from '@/views/engineeringDelivery/allEngineering/echartConfig.js'
import equipmentTable from '@/views/engineeringDelivery/allEngineering/components/equipmentTable.vue'
import equipmentTableMerge from '@/views/engineeringDelivery/allEngineering/components/equipmentTableMerge.vue'
import fileTable from '@/views/engineeringDelivery/allEngineering/components/fileTable.vue'
import overInfo from '@/views/engineeringDelivery/allEngineering/components/overInfo.vue'
// import performanceTable from '@/views/engineeringDelivery/allEngineering/components/performanceTable.vue'
import evaluateInfo from '@/views/engineeringDelivery/allEngineering/components/evaluateInfo.vue'
import childOrder from '@/views/engineeringDelivery/allEngineering/components/childOrder.vue'
import * as echarts from 'echarts'
import { isEmpty } from '@/utils/util.js'
import BackToLastPage from '@/components/backToLastPage/index'
import EngineeringPreviewDetail from '@/views/OrderPreviewDetail/engineeringPreviewDetail.vue'
import { CustomerOrderStatus } from '@/config/enums'
export default {
  name: 'engineeringProjectDetail',
  components: {
    OrderTag,
    EditEngineeringDialog,
    FlowInfo,
    equipmentTable,
    equipmentTableMerge,
    fileTable,
    overInfo,
    // performanceTable,
    evaluateInfo,
    childOrder,
    BackToLastPage,
    EngineeringPreviewDetail,
    EvaluateInfo,
    RateDialog
  },
  props: ['from'],
  data() {
    return {
      pageLoading: false,
      orderDetailBase: {}, // 详情接口
      stageTypeList: [], // 工程阶段列表
      dialogVisible: false, //编辑弹窗
      formParams: {}, // 编辑表单
      otherInfoActive: 0, // 其他信息-当前展示
      otherInfoActiveName: '阶段视图', // 其他信息-当前展示Label
      // 进度阶段视图
      progressList: [],
      // 附件信息列表
      attachmentFiles: [],
      // 其他信息-列表
      otherInfoModuleList: [
        {
          label: '阶段视图',
          imgPath: 'jdst',
          showSteps: ['UNDER_CONSTRUCTION', 'READY_APPROVE', 'FINISH', 'CLOSE', 'READY_COMMENT']
        },
        {
          label: '器材合并清单',
          imgPath: 'qcqd',
          showSteps: ['UNDER_CONSTRUCTION', 'READY_APPROVE', 'FINISH', 'CLOSE', 'READY_COMMENT']
        },
        {
          label: '完成信息',
          imgPath: 'wcxx',
          showSteps: ['READY_APPROVE', 'FINISH', 'CLOSE', 'READY_COMMENT']
        },
        {
          label: '附件信息',
          imgPath: 'fjxx',
          showSteps: ['UNDER_CONSTRUCTION', 'READY_APPROVE', 'FINISH', 'CLOSE', 'READY_COMMENT']
        }
      ],
      engineerList: [], // 工单占比列表
      projectStageId: '', // 当前项目阶段
      finishInfo: {}, // 完成信息
      performanceRecords: [], // 绩效信息
      performanceContents: [], // 工作内容
      //巡检项目跟踪流程奇怪，需要自己传
      orderEvents: {
        CREATE: { label: '创建工程', key: 'CREATE' },
        EDIT: { label: '编辑工程', key: 'EDIT' },
        PUBLISH: { label: '发布工程', key: 'PUBLISH' },
        FINISH: { label: '完成工程', key: 'FINISH' }
      },
      path: '',
      totalScore: 0,
      previewVisible: false,
      rateDialogVisible: false
    }
  },
  computed: {
    orderNo() {
      return this.$route.query.orderNo
    },

    // 客户商订单状态
    customerOrderStatusConfig() {
      if (!this.orderDetailBase.customerOrderStatus) return {}
      return CustomerOrderStatus[this.orderDetailBase.customerOrderStatus]
    },
    lastPageUrl() {
      return this.$route.query.back || '/allEngineering'
    },
    // 预览工单
    previewOrder() {
      const { customerOrderStatus, orderNo } = this.orderDetailBase
      console.log(customerOrderStatus)
      //待验收、待审核、已完工
      return ['READY_ACCEPTANCE', 'READY_APPROVE', 'FINISH'].includes(customerOrderStatus)
    },
    // 是否展示验收信息
    showEvaluateInfo() {
      const { customerOrderStatus, commentInfo } = this.orderDetailBase
      // console.log(customerOrderStatus, commentInfo)
      // const closeHasInfo = customerOrderStatus == 'CLOSE' && commentInfo
      // if (closeHasInfo) return true
      // commentInfo 存在，则展示
      return commentInfo
    }
  },
  async created() {
    await this.getOrderDetail()
    this.getStageTypeList() // 工程阶段列表
  },
  mounted() {},
  methods: {
    // 显示验收弹窗
    showComment() {
      this.rateDialogVisible = true
      console.log('showComment')
    },
    // 预览工单
    previewOrderFn() {
      this.previewVisible = true
    },
    // 关闭工程
    async closeOrder() {
      // engineeringProjectClose
      try {
        const memo = await this.$esPrompt({
          content: `确定关闭当前工程？`,
          title: '提示',
          inputName: '',
          rules: { value: [{ required: true, message: `关单原因不能为空`, trigger: 'blur' }] },
          maxlength: 120,
          labelWidth: '0px',
          inputType: 'textarea',
          placeholder: `请输入关单原因`,
          isShowCustomizeTitle: true
        })
        await ApiEngineering.engineeringProjectClose({
          orderNo: this.orderNo,
          memo
        })
        await this.getOrderDetail()
        this.getStageTypeList() // 工程阶段列表
      } catch (error) {
        error.errMsg && this.$message.error(error.errMsg)
      }
    },
    isEmpty,
    // 编辑成功
    async editSuccess() {
      await this.getOrderDetail()
      this.getStageTypeList() // 工程阶段列表
    },
    // 切换项目阶段
    changeProjectStep(data) {
      allEngineering
        .engineeringProjectStageSwitch({
          stageId: data,
          orderNo: this.orderDetailBase.orderNo
        })
        .then((res) => {
          this.$message.success('项目阶段切换成功!')
        })
    },

    percentage(item) {
      const { finishedOrderNum, total, terminatedOrderNum } = item
      if (finishedOrderNum + terminatedOrderNum === 0) {
        return 0
      }
      const _f = ((finishedOrderNum + terminatedOrderNum) / total) * 100 //规则：(已完成+已终止)/全部
      return Math.trunc(_f) // 使用 Math.trunc() 来截断小数部分，避免四舍五入
    },
    // 获取颜色
    getColor(num) {
      if (num === 100) {
        return '#68c240'
      }
    },
    // 初始化工单占比环形图
    initChart(dataList) {
      const chart = echarts.init(this.$refs.huanChart)
      let huanOption = getHuanOptions(dataList)
      chart.setOption(huanOption)
    },
    // 获取order详情
    async getOrderDetail() {
      this.pageLoading = true
      await ApiEngineering.engineeringProjectDetail({ orderNo: this.orderNo })
        .then((res) => {
          this.pageLoading = false
          this.orderDetailBase = res
          this.progressList = res.engineeringStageViews || [] // 阶段视图
          this.attachmentFiles = res.attachmentFiles || [] // 附件列表
          this.projectStageId = res.projectStageId // 项目阶段id
          // 工单占比列表
          let engineerList = res.engineerList || []
          //重置orderNum数量
          engineerList.forEach((item) => {
            if (!item.orderNum) item.orderNum = 1
          })
          //获取总数量，一般为3，工程项目例外，为了契合工程项目而写的方法
          const orderNumTotal = engineerList.reduce((total, item) => total + item.orderNum, 0)
          //不包含最后一项的百分比和,方便计算最后一项，因为最后一项是求差计算，保证相加为100%
          let ratioTotal = 0
          engineerList.forEach((item, index) => {
            if (index !== engineerList.length - 1) {
              item.allocationRatio = parseInt((item.orderNum / orderNumTotal) * 100)
              ratioTotal += item.allocationRatio
            } else {
              item.allocationRatio = 100 - ratioTotal
            }
            item.allocationScore = (this.totalScore * item.allocationRatio) / 100
          })
          this.engineerList = engineerList.map((e) => {
            return {
              name: e.userName,
              value: e.orderNum,
              allocationRatio: e.allocationRatio
            }
          })
          this.initChart(this.engineerList)
          // 完成信息
          this.finishInfo = res.finishInfo || {}
          // 绩效信息
          this.performanceRecords = (res.performance && res.performance.performanceRecords) || []
          this.performanceContents = (res.performance && res.performance.performanceContents) || []
          this.performanceContentAll = (res.performance && res.performance.performanceContentAll) || [] // 工作内容合并（原工作内容+外包）
          console.log(this.totalScore)
          this.totalScore = (res.performance && res.performance.totalScore) || 0
        })
        .catch((err) => {
          this.$log.error(err)
          this.pageLoading = false
          err.errMsg && this.$message.error(err.errMsg)
        })
    },
    // 获取工程阶段列表
    async getStageTypeList() {
      const result = await allEngineering.getStageTypeList({
        projectId: this.orderDetailBase.id
      })
      const stageTypeList = result || []
      stageTypeList.forEach((v) => {
        v.key = v.stageId
        v.label = v.stageName
      })
      this.stageTypeList = stageTypeList || []
    },
    // 删除工程
    async deleteEngineer() {
      try {
        if (this.orderDetailBase.orderNum) {
          return await this.$esConfirm({ content: `已有工单，当前不支持此操作！`, showCancelButton: false })
        }
        await this.$esConfirm({ content: '确定删除当前工程？' })
        await ApiEngineering.engineeringProjectRemove({ id: this.orderDetailBase.id }) // id :工程项目id
        this.$message.success('删除成功')
        // 删除成功回到列表页
        this.$router.push('/allEngineering/')
      } catch (error) {
        error.errMsg && this.$esConfirm({ content: error.errMsg })
      }
    },
    // 编辑弹窗
    async editEngineer() {
      if (this.orderDetailBase.orderNum) {
        return await this.$esConfirm({ content: `已有工单，当前不支持此操作！`, showCancelButton: false })
      }
      this.dialogVisible = true
      // form表单赋值
      // this.formParams=
    },
    // 关闭弹窗
    closeDialog(dialogVisible) {
      this.dialogVisible = dialogVisible
    },
    // 完成工程，form表单赋值
    async overEngineer() {
      // 如果没有单子
      let { finishedNum, closedNum, canceledNum, discardedNum, orderNum } = this.orderDetailBase
      if (orderNum === 0) {
        return await this.$esConfirm({ content: `该工程下没有工单，当前不支持此操作！`, showCancelButton: false })
      }
      // 判断工程下的工单状态全为【已完工】或【已关单】或【已取消】或【已作废】
      if (!(finishedNum + closedNum + canceledNum + discardedNum == orderNum)) {
        return await this.$esConfirm({ content: `具有未完成工单，当前不支持此操作！`, showCancelButton: false })
      }
      // 判断来源是否为参与工程详情
      const path = this.from !== 'involved' ? '/allEngineering/engineeringOver' : '/involvedEngineering/engineeringOver'
      this.publicGoPath(path, '', 'isShowAll') // 审核和修订 拦截异常绩效分配
    },
    // 审核工程
    auditEngineer() {
      // 判断来源是否为参与工程详情
      const path =
        this.from !== 'involved' ? '/allEngineering/engineeringAudit' : '/involvedEngineering/engineeringAudit'
      this.publicGoPath(path, '', 'isShowAll') // 审核和修订 拦截异常绩效分配
    },
    // 修订工程
    reviseEngineer(performanceRevise) {
      // 判断来源是否为参与工程详情
      const path =
        this.from !== 'involved' ? '/allEngineering/engineeringRevise' : '/involvedEngineering/engineeringRevise'
      this.publicGoPath(path, performanceRevise)
    },
    publicGoPath(path, performanceRevise, isShowAll) {
      const back = this.$route.fullPath
      this.$router.push({
        path,
        query: {
          orderNo: this.orderNo,
          back,
          performanceRevise: performanceRevise === 'performanceRevise' ? true : '',
          isShowAll: isShowAll === 'isShowAll' ? true : ''
        }
      })
    },
    // 其他信息内容tab切换
    changeOtherInfo(index, label) {
      this.otherInfoActive = index
      this.otherInfoActiveName = label
      // if (label == '工单占比' ) {
      //   this.initChart() // 初始化工单占比环形图
      // }
    }
  }
}
</script>
<style lang="scss" scoped>
.engineering-detail-wrap {
  background: none;
  height: calc(100vh - 56px);
  overflow-y: auto;

  .chart-wrap {
    display: flex;
    align-items: center;
    justify-content: center;

    .no-data {
      text-align: center;
      color: #999;
      margin-top: 15px;
      font-size: 16px;
    }
  }

  .orderStatus {
    margin-right: 24px;
  }

  .base-info-wrap,
  .other-info-wrap,
  .order-info-wrap {
    background-color: #fff;
    padding: 24px;
    margin-bottom: 16px;
    border-radius: 4px;
    box-shadow: 0px 0px 17px 0px rgba(12, 31, 80, 0.08);
    overflow: auto;
  }

  .base-info-top,
  .other-info-top,
  .order-info-top {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding-bottom: 16px;
    border-bottom: 1px solid #e5e5e5;
    margin-bottom: 20px;

    .base-info-left {
      display: flex;
      align-items: center;
    }
  }

  .base-info-top,
  .order-info-top {
    .title {
      // font-family: PingFangSC, PingFang SC;
      font-weight: 500;
      font-size: 18px;
      color: #222222;
      // line-height: 25px;
      text-align: left;
      // font-style: normal;
      margin-right: 12px;
      max-width: 300px;
      overflow: hidden;
      white-space: nowrap;
      text-overflow: ellipsis;
    }
  }

  .other-info-right {
    .text {
      font-weight: 500;
      font-size: 16px;
      color: #317dff;
      line-height: 22px;
    }
  }

  .module-title-wrap {
    display: flex;
    align-items: center;

    .module-title {
      display: flex;
      align-items: center;
      justify-content: center;
      width: 110px;
      height: 34px;
      border-radius: 4px;
      margin-right: 24px;
      cursor: pointer;

      .img {
        width: 24px;
        height: 24px;
        margin-right: 10px;
      }

      .text {
        font-weight: 500;
        font-size: 16px;
        color: rgba(34, 34, 34, 0.9);
      }
    }

    .active {
      background: #f0f7ff;

      .text {
        color: #207df5;
      }
    }
  }

  .other-info-bot {
    .progress-info-wrap {
      display: flex;
      align-items: center;
      flex-wrap: wrap;

      .progress-info-item {
        display: flex;
        align-items: center;
        justify-content: space-between;
        width: 200px;
        height: 92px;
        background: #fafafc;
        border-radius: 4px;
        padding: 0 20px;
        margin-right: 24px;
        margin-bottom: 24px;

        .left-info {
          display: flex;
          flex-direction: column;

          .left-top-info {
            display: flex;
            align-items: flex-end;

            .left-text {
              font-weight: 500;
              font-size: 24px;
              color: #222222;
              margin-right: 8px;
            }

            .right-text {
              font-weight: 400;
              font-size: 14px;
              color: #8c9299;
              margin-bottom: 4px;
            }
          }

          .left-bot-info {
            margin-top: 8px;
            max-width: 84px;
            overflow: hidden;
            text-overflow: ellipsis;
            white-space: nowrap;
            font-weight: 400;
            font-size: 14px;
            color: #333;
          }
        }
      }
    }
  }

  .order-info-bot {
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
}
</style>
<style lang="css">
.engineering-detail-wrap .el-tabs__nav-wrap::after {
  background-color: #fff;
}

.engineering-detail-wrap .base-info-bot .base-info-label {
  background: #f7f9fc;
  font-weight: 500;
  font-size: 14px;
  background-color: #f3f8ff;
  color: rgba(51, 51, 51, 0.9);
  /* text-align: center; */
  /* 文字不换行 */
  white-space: nowrap;
  min-width: 150px;
  max-width: 150px;
  width: 10%;
}

.engineering-detail-wrap .base-info-bot .base-info-value {
  font-weight: 400;
  font-size: 14px;
  color: rgba(51, 51, 51, 0.9);
  padding-left: 24px;
  width: 20%;
}

.engineering-detail-wrap .right-info .el-progress-circle .el-progress__text {
  display: block;
  font-weight: bold;
  font-size: 18px !important;
  /* color: #207df5 !important; */
}

.engineering-detail-wrap .right-info .el-progress--circle .el-progress__text {
  display: block;
  font-weight: bold;
  font-size: 18px !important;
  /* color: #207df5 !important; */
}

.base-info-bot .el-descriptions__body {
  display: flex;
  justify-content: space-between;
}
</style>
