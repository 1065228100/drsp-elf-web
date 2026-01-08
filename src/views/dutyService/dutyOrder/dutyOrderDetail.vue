<!-- 值守工单详情 -->
<template>
  <div class="app-container" v-loading="pageLoading">
    <!-- 抬头标题 -->
    <el-page-header
      title=""
      :content="`工单详情 ${detailInfo.orderNo ? '- ' + detailInfo.orderNo : ''}`"
      @back="goBack"
    >
      <template slot="content">
        <div class="header-content">
          <div class="header-left">
            <span class="order-title">工单详情{{ detailInfo.orderNo ? ' - ' + detailInfo.orderNo : '' }}</span>
            <div class="header-tags">
              <OrderStatusTag :status="status" />
              <span class="performance-amount" v-if="detailInfo.totalScore">¥{{ detailInfo.totalScore }}</span>
              <el-button type="text" size="medium" @click="openFlowDialog" class="flow-btn">流程</el-button>
            </div>
          </div>
          <div class="header-actions">
            <el-button type="primary" size="mini" v-if="canDispatchOrder" @click="openDispatchDialog('dispatch')">
              派单
            </el-button>
            <el-button type="warning" size="mini" v-if="canRedispatchOrder" @click="openDispatchDialog('redispatch')">
              改派
            </el-button>
            <el-button type="danger" size="mini" v-if="canCloseOrder" :loading="closeLoading" @click="handleCloseOrder">
              关单
            </el-button>
          </div>
        </div>
      </template>
    </el-page-header>

    <el-divider></el-divider>

    <!-- 基本信息 -->
    <div class="info-section">
      <div class="section-title">
        <i class="el-icon-document"></i>
        基本信息
      </div>
      <el-descriptions :column="3" border>
        <el-descriptions-item label="班次日期">
          {{ detailInfo.dutyDateDesc || '--' }}
        </el-descriptions-item>
        <el-descriptions-item label="班次时间">
          {{ detailInfo.batchTimeRange || '--' }}
        </el-descriptions-item>
        <el-descriptions-item label="实施时间">
          {{ detailInfo.startTimeDesc || detailInfo.startTime || '--' }}
        </el-descriptions-item>
        <el-descriptions-item label="实施地点">
          {{ detailInfo.address || '--' }}
        </el-descriptions-item>
        <el-descriptions-item label="值守中心">
          {{ detailInfo.centerName || detailInfo.dutyCenter || '--' }}
        </el-descriptions-item>
        <el-descriptions-item label="值守工位">
          {{ detailInfo.stationName || detailInfo.dutyStation || '--' }}
        </el-descriptions-item>
        <el-descriptions-item label="负责人">
          {{ detailInfo.ownerUserName || detailInfo.principal || '--' }}
        </el-descriptions-item>
        <el-descriptions-item label="紧急程度">
          {{ detailInfo.priorityLevelDesc || detailInfo.priorityLevel || detailInfo.urgency || '--' }}
        </el-descriptions-item>
        <el-descriptions-item label="排班方案">
          {{ detailInfo.schemeName || detailInfo.siteScheme || '--' }}
        </el-descriptions-item>
        <el-descriptions-item label="值守班次">
          {{ detailInfo.batchName || '--' }}
        </el-descriptions-item>
        <el-descriptions-item label="工程师">
          {{ detailInfo.engineerNames || '--' }}
        </el-descriptions-item>
      </el-descriptions>
    </div>

    <!-- 出发到达信息 -->
    <div class="info-section" v-if="reachInfo.reachTime">
      <div class="section-title">
        <i class="el-icon-position"></i>
        到达信息
      </div>
      <el-descriptions :column="3" border>
        <el-descriptions-item label="到达时间">
          {{ formatDate(reachInfo.reachTime) }}
        </el-descriptions-item>
        <el-descriptions-item label="签到类型">
          {{ reachInfo.signTypeDesc || '--' }}
        </el-descriptions-item>
        <el-descriptions-item label="距离(米)">
          {{ (reachInfo.distance && Number(reachInfo.distance).toFixed(2)) || '--' }}
        </el-descriptions-item>
        <el-descriptions-item label="到达位置">
          {{ reachInfo.signAddress || '--' }}
        </el-descriptions-item>
      </el-descriptions>
    </div>

    <!-- 完工信息 -->
    <div class="info-section" v-if="completionInfo.finishTime">
      <div class="section-title">
        <i class="el-icon-circle-check"></i>
        完工信息
      </div>
      <el-descriptions :column="3" border>
        <el-descriptions-item label="操作人">
          {{ completionInfo.finishUserName || '--' }}
        </el-descriptions-item>
        <el-descriptions-item label="完工时间">
          {{ formatDate(completionInfo.finishTime) || '--' }}
        </el-descriptions-item>
        <el-descriptions-item label="完工描述" :span="3">
          {{ completionInfo.finishDescription || '--' }}
        </el-descriptions-item>
        <!-- 完工图片 -->
        <el-descriptions-item label="完工图片" :span="3">
          <el-image
            v-for="(item, index) in completionInfo.finishFiles || []"
            :key="index"
            :src="item"
            :preview-src-list="completionInfo.finishFiles || [].map((item) => item)"
            style="width: 100px; height: 100px; margin-right: 10px"
          ></el-image>
          <span v-if="!completionInfo.finishFiles || completionInfo.finishFiles.length === 0">--</span>
        </el-descriptions-item>
      </el-descriptions>
    </div>
    <!-- 绩效信息 -->
    <div class="info-section" v-if="status === 'FINISH'">
      <div class="section-title">
        <i class="el-icon-s-data"></i>
        绩效信息
      </div>
      <div style="display: flex; gap: 20px">
        <div
          style="
            width: 200px;
            display: flex;
            flex-direction: column;
            justify-content: center;
            align-items: center;
            background-color: #f8fcf5;
            border: 1px solid #e1f3d8;
            border-radius: 4px;
            padding: 20px;
          "
        >
          <div style="font-size: 14px; color: #606266; margin-bottom: 10px">绩效总分</div>
          <div style="font-size: 32px; color: #67c23a; font-weight: bold">{{ performanceTotalScore }}</div>
        </div>
        <div style="flex: 1">
          <el-table :data="performanceInfo.performanceContentAll" border style="width: 100%">
            <el-table-column prop="typeName" label="考核项" align="center"></el-table-column>
            <el-table-column prop="calcScore" label="分值" align="center">
              <template slot-scope="scope">
                {{ scope.row.calcScore }}
              </template>
            </el-table-column>
          </el-table>
        </div>
      </div>
    </div>
    <!-- 审核信息 -->
    <div class="info-section" v-if="approveInfo.approveTime">
      <div class="section-title">
        <i class="el-icon-circle-check"></i>
        审核信息
      </div>
      <el-descriptions :column="3" border>
        <el-descriptions-item label="审核人">
          {{ approveInfo.approveUserName || '--' }}
        </el-descriptions-item>
        <el-descriptions-item label="审核时间">
          {{ formatDate(approveInfo.approveTime) || '--' }}
        </el-descriptions-item>
        <el-descriptions-item label="绩效分">
          {{ approveInfo.totalScore }}
        </el-descriptions-item>
        <el-descriptions-item label="审核备注" :span="3">
          {{ approveInfo.memo || '--' }}
        </el-descriptions-item>
        <!-- 审核图片 -->
        <el-descriptions-item label="审核图片" :span="3">
          <el-image
            v-for="(url, index) in approveInfo.approveFileUrls || []"
            :key="index"
            :src="url"
            :preview-src-list="approveInfo.approveFileUrls || []"
            style="width: 100px; height: 100px; margin-right: 10px"
          ></el-image>
          <span v-if="!approveInfo.approveFileUrls || approveInfo.approveFileUrls.length === 0">--</span>
        </el-descriptions-item>
      </el-descriptions>
    </div>

    <!-- 审核操作 -->
    <div class="info-section" v-if="status === 'READY_APPROVE'">
      <div class="section-title">
        <i class="el-icon-user"></i>
        审核操作
      </div>
      <el-form ref="auditForm" :model="auditForm" :rules="auditRules" label-width="120px" size="medium">
        <!-- 绩效类型选择 -->
        <el-form-item label="绩效值" prop="performanceTypeId" required>
          <div class="performance-select-group">
            <el-select
              v-model="auditForm.performanceTypeId"
              placeholder="请选择绩效值"
              filterable
              style="width: 300px"
              @change="onPerformanceTypeChange"
            >
              <el-option v-for="item in performanceTypeOptions" :key="item.id" :label="item.typeName" :value="item.id">
                <span>{{ item.typeName }}</span>
                <span style="float: right; color: #8492a6; font-size: 13px">¥{{ item.score }}</span>
              </el-option>
            </el-select>
            <span class="current-performance" v-if="detailInfo.performanceValue">
              当前绩效: ¥{{ detailInfo.performanceValue }}
            </span>
          </div>
        </el-form-item>

        <!-- 奖惩信息 -->
        <el-form-item label="奖惩信息">
          <div class="reward-punish-list">
            <div v-for="(item, index) in auditForm.rewardPunishList" :key="index" class="reward-punish-item">
              <span class="item-type" :class="item.policyType === 'REWARD' ? 'type-reward' : 'type-punish'">
                {{ item.policyType === 'REWARD' ? '奖励' : '惩罚' }}
              </span>
              <span class="item-name">{{ item.name }}</span>
              <span class="item-amount" :class="item.amount > 0 ? 'amount-plus' : 'amount-minus'">
                {{ item.amount > 0 ? '+' : '' }}¥{{ item.amount }}
              </span>
              <el-button
                type="text"
                size="small"
                icon="el-icon-delete"
                @click="removeRewardPunish(index)"
                style="color: #f56c6c"
                >删除</el-button
              >
            </div>
            <el-button
              type="primary"
              size="small"
              icon="el-icon-plus"
              @click="showAddRewardPunishDialog"
              style="margin-top: 10px"
              >添加奖惩</el-button
            >
          </div>
        </el-form-item>

        <!-- 最终绩效值显示 -->
        <el-form-item label="最终绩效" v-if="finalPerformance !== null">
          <div class="final-performance">
            <span class="final-amount">¥{{ finalPerformance.toFixed(2) }}</span>
            <span class="calculation-tip" v-if="auditForm.rewardPunishList.length > 0">
              (基础绩效 {{ selectedPerformanceScore }} + 奖惩合计 {{ rewardPunishTotal }})
            </span>
          </div>
        </el-form-item>

        <!-- 审核说明 -->
        <el-form-item label="审核说明" prop="memo">
          <el-input
            v-model="auditForm.memo"
            type="textarea"
            :rows="4"
            placeholder="请输入审核说明..."
            maxlength="500"
            show-word-limit
          ></el-input>
        </el-form-item>

        <!-- 审核图片 -->
        <el-form-item label="审核图片">
          <imgUpload :file-list.sync="auditForm.approveFileUrls" :limit="5"></imgUpload>
          <div class="upload-tips">最多上传5张图片,支持.jpeg, .jpg, .png, .JPG, .PNG格式</div>
        </el-form-item>
      </el-form>

      <div class="audit-buttons">
        <el-button type="primary" @click="submitAudit" :loading="auditLoading">审核通过</el-button>
        <el-button @click="cancelAudit">取消</el-button>
      </div>
    </div>

    <!-- 按钮区域 -->
    <div class="form-buttons" v-if="mode !== 'view'">
      <el-button @click="goBack" class="cancel-btn">返回</el-button>
      <el-button type="primary" @click="handleEdit" class="confirm-btn" v-if="canEdit">编辑</el-button>
    </div>

    <!-- 流程弹窗 -->
    <FlowInfo ref="flowInfo" :orderNo="detailInfo.orderNo" />
    <!-- 派单/改派弹窗 -->
    <el-dialog
      v-if="dispatchDialogVisible"
      custom-class="contentSettingDialog"
      :title="dispatchDialogMode === 'redispatch' ? '改派' : '派单'"
      :visible.sync="dispatchDialogVisible"
      width="850px"
      :close-on-click-modal="false"
    >
      <PublicDispatch
        v-if="dispatchDialogVisible"
        :order-no="detailInfo.orderNo"
        :default-provider-id="detailInfo.providerId || detailInfo.centerId || ''"
        :is-edit="dispatchDialogMode === 'redispatch'"
        selection-mode="single"
        type="duty"
        @cancel="dispatchDialogVisible = false"
        @success="handleDispatchSuccess"
      />
    </el-dialog>

    <!-- 添加奖惩弹窗 -->
    <el-dialog
      custom-class="contentSettingDialog"
      title="添加奖惩"
      :visible.sync="addRewardPunishDialogVisible"
      width="500px"
      :close-on-click-modal="false"
    >
      <el-form ref="rewardPunishForm" :model="rewardPunishForm" :rules="rewardPunishRules" label-width="100px">
        <el-form-item label="奖惩类型：" prop="policyType" required>
          <el-radio-group v-model="rewardPunishForm.policyType">
            <el-radio label="REWARD">奖励</el-radio>
            <el-radio label="PUNISH">惩罚</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="奖惩项：" prop="rewardPunishItemId" required>
          <el-select
            v-model="rewardPunishForm.rewardPunishItemId"
            placeholder="请选择奖惩项"
            filterable
            style="width: 100%"
            @change="onRewardPunishItemChange"
          >
            <el-option
              v-for="item in filteredRewardPunishItemList"
              :key="item.id"
              :label="item.name"
              :value="item.id"
            ></el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="金额：" prop="amount" required>
          <el-input-number v-model="rewardPunishForm.amount" disabled style="width: 100%"></el-input-number>
        </el-form-item>
      </el-form>
      <div slot="footer" class="dialog-footer">
        <el-button @click="addRewardPunishDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="confirmAddRewardPunish">确定</el-button>
      </div>
    </el-dialog>
  </div>
</template>

<script>
import FlowInfo from '@/views/order/publicComponents/flowInfo'
import { dutyOrderDetail, orderApprove, orderClose } from '@/apis/settlementCenter'
import ApiOrder from '@/apis/order'
import imgUpload from '@/components/imgUpload'
import PublicDispatch from '@/views/order/publicComponents/publicDispatch'
import dayjs from 'dayjs'

export default {
  name: 'dutyOrderDetail',
  components: {
    FlowInfo,
    imgUpload,
    PublicDispatch
  },
  props: {},
  data() {
    return {
      pageLoading: false,
      mode: 'view', // view-查看, edit-编辑
      detailInfo: {},

      // 绩效类型选项
      performanceTypeOptions: [],

      // 审核相关
      auditForm: {
        performanceTypeId: '', // 绩效类型ID
        performanceContents: [], // 绩效内容数组
        rewardPunishList: [], // 奖惩列表
        memo: '', // 审核说明
        approveFileUrls: [] // 审核图片
      },
      auditRules: {
        performanceTypeId: [{ required: true, message: '请选择绩效值', trigger: 'change' }]
      },
      auditLoading: false,
      // 添加奖惩弹窗
      addRewardPunishDialogVisible: false,
      rewardPunishForm: {
        policyType: 'REWARD',
        rewardPunishItemId: null,
        amount: 0
      },
      rewardPunishRules: {
        policyType: [{ required: true, message: '请选择奖惩类型', trigger: 'change' }],
        rewardPunishItemId: [{ required: true, message: '请选择奖惩项', trigger: 'change' }],
        amount: [{ required: true, message: '请输入金额', trigger: 'blur' }]
      },
      rewardPunishItemList: [],
      dispatchDialogVisible: false,
      dispatchDialogMode: 'dispatch',
      closeLoading: false
    }
  },
  computed: {
    status() {
      return this.detailInfo.status || ''
    },
    orderNo() {
      return this.$route.query.orderNo || ''
    },
    canEdit() {
      // 根据状态判断是否可以编辑
      return ['PENDING_DISPATCH', 'PENDING_ACCEPT'].includes(this.detailInfo.status)
    },
    performanceTotalScore() {
      if (!this.performanceInfo.performanceContentAll) {
        return 0
      }
      return this.performanceInfo.performanceContentAll.reduce((acc, cur) => acc + (Number(cur.calcScore) || 0), 0)
    },
    approveInfo() {
      return this.detailInfo.approveInfo || {}
    },
    performanceInfo() {
      return this.detailInfo.performance || {}
    },
    completionInfo() {
      return this.detailInfo.finishInfo || {}
    },
    reachInfo() {
      return this.detailInfo.reachInfo || {}
    },
    // 选中的绩效分数
    selectedPerformanceScore() {
      if (!this.auditForm.performanceTypeId) return 0
      const selected = this.performanceTypeOptions.find((item) => item.id === this.auditForm.performanceTypeId)
      return selected ? Number(selected.score || 0) : 0
    },
    // 奖惩合计
    rewardPunishTotal() {
      return this.auditForm.rewardPunishList.reduce((sum, item) => {
        const amount = Number(item.amount) || 0
        return sum + amount
      }, 0)
    },
    // 最终绩效值 = 基础绩效 + 奖惩合计
    finalPerformance() {
      return this.selectedPerformanceScore + this.rewardPunishTotal
    },
    // 根据奖惩类型过滤奖惩项列表
    filteredRewardPunishItemList() {
      if (!this.rewardPunishForm.policyType) {
        return []
      }
      // REWARD 对应 policyType === 'REWARD'
      // PUNISH 对应 policyType === 'PUNISH'
      return this.rewardPunishItemList.filter((item) => item.policyType === this.rewardPunishForm.policyType)
    },
    canDispatchOrder() {
      return this.status === 'READY_DISPATCH'
    },
    canRedispatchOrder() {
      return ['READY_ACCEPT', 'BACK'].includes(this.status)
    },
    canCloseOrder() {
      const closableStatus = ['READY_DISPATCH', 'READY_ACCEPT', 'READY_REACH', 'READY_COMPLETE', 'READY_APPROVE']
      return closableStatus.includes(this.status)
    }
  },
  watch: {},
  created() {
    this.mode = this.$route.query.mode || 'view'
    if (!this.orderNo) {
      this.$message.warning('缺少工单编号')
      this.goBack()
      return
    }
    this.getOrderDetail()
    this.getPerformanceTypeList() // 获取绩效类型列表
    this.getRewardPunishItemList() // 获取奖惩项列表
  },
  methods: {
    goBack() {
      this.$router.go(-1)
    },
    // 获取订单详情
    async getOrderDetail() {
      if (!this.orderNo) return
      try {
        this.pageLoading = true
        const res = await dutyOrderDetail({ orderNo: this.orderNo })
        const detail = res || {}
        this.detailInfo = detail

        // 初始化审核表单的绩效值
        if (this.detailInfo.status === 'READY_APPROVE') {
          // 如果有绩效内容,回显绩效类型
          if (
            detail &&
            detail.performance &&
            detail.performance.performanceContents &&
            Array.isArray(detail.performance.performanceContents) &&
            detail.performance.performanceContents.length > 0
          ) {
            const firstContent = detail.performance.performanceContents[0]
            this.auditForm.performanceTypeId = firstContent.typeId || ''
            this.auditForm.performanceContents = detail.performance.performanceContents.map((item) => ({
              calcFactor: item.calcFactor || 100,
              calcScore: item.calcScore || 0,
              calcType: item.calcType || 2,
              dataType: item.dataType || 0,
              id: item.id || '',
              originalCalcScore: item.originalCalcScore || 0,
              performanceType: item.performanceType || 0,
              providerScore: item.providerScore || 0,
              scale: item.scale || 1,
              score: item.score || 0,
              standard: item.standard || '',
              typeCount: item.typeCount || 1,
              typeId: item.typeId || '',
              typeName: item.typeName || ''
            }))
          }
        }
      } catch (error) {
        this.$message.error(error.errMsg || '获取工单详情失败')
        this.goBack()
      } finally {
        this.pageLoading = false
      }
    },

    // 获取绩效类型列表
    async getPerformanceTypeList() {
      try {
        const res = await ApiOrder.performanceTypeList({
          orderType: 6, // 值守工单绩效类型
          type: 0
        })
        this.performanceTypeOptions = (res.result || []).map((item) => ({
          id: item.id || item.typeId || '',
          typeName: item.name || item.typeName || '',
          score: item.score || item.originalScore || 0,
          ...item
        }))
      } catch (error) {
        console.error('获取绩效类型列表失败', error)
        // 获取绩效类型列表失败
        this.performanceTypeOptions = []
      }
    },

    // 绩效类型变更处理
    onPerformanceTypeChange(typeId) {
      if (!typeId) return

      const selectedOption = this.performanceTypeOptions.find((item) => item.id === typeId)

      if (selectedOption) {
        // 更新或创建 performanceContents
        if (this.auditForm.performanceContents.length > 0) {
          // 更新第一个绩效内容
          this.auditForm.performanceContents[0] = {
            ...this.auditForm.performanceContents[0],
            typeId: selectedOption.id || '',
            typeName: selectedOption.typeName || '',
            score: selectedOption.score || 0,
            calcScore: selectedOption.score || 0,
            providerScore: selectedOption.score || 0,
            originalCalcScore: selectedOption.score || 0
          }
        } else {
          // 创建新的绩效内容
          this.auditForm.performanceContents = [
            {
              calcFactor: 100,
              calcScore: selectedOption.score || 0,
              calcType: 2,
              dataType: 0,
              id: '',
              originalCalcScore: selectedOption.score || 0,
              performanceType: 0,
              providerScore: selectedOption.score || 0,
              scale: 1,
              score: selectedOption.score || 0,
              standard: '',
              typeCount: 1,
              typeId: selectedOption.id || '',
              typeName: selectedOption.typeName || ''
            }
          ]
        }
      }
    },

    // 打开流程弹窗
    openFlowDialog() {
      if (!this.detailInfo.orderNo) {
        this.$message.warning('工单编号不存在')
        return
      }
      this.$refs.flowInfo.initData()
    },
    openDispatchDialog(mode = 'dispatch') {
      if (!this.detailInfo.orderNo) {
        this.$message.warning('工单编号不存在')
        return
      }
      this.dispatchDialogMode = mode
      this.dispatchDialogVisible = true
    },
    async handleCloseOrder() {
      if (!this.detailInfo.orderNo || this.closeLoading) {
        return
      }
      try {
        await this.$esConfirm({ content: `确定关单"${this.detailInfo.orderNo}"吗？` })
      } catch (error) {
        return
      }
      try {
        this.closeLoading = true
        await orderClose({ orderNo: this.detailInfo.orderNo })
        this.$message.success('关单成功')
        await this.getOrderDetail()
      } catch (error) {
        error && error.errMsg && this.$message.error(error.errMsg)
      } finally {
        this.closeLoading = false
      }
    },
    async handleDispatchSuccess() {
      this.dispatchDialogVisible = false
      await this.getOrderDetail()
    },
    // 编辑
    handleEdit() {
      this.$router.push({
        path: this.$route.path,
        query: { ...this.$route.query, mode: 'edit' }
      })
    },
    // 获取奖惩项列表
    async getRewardPunishItemList() {
      try {
        const res = await ApiOrder.performanceTypeList({
          orderType: 7 // 奖惩方案
        })
        this.rewardPunishItemList = res.result || []
      } catch (error) {
        // 获取奖惩项列表失败
        this.rewardPunishItemList = []
      }
    },
    // 显示添加奖惩弹窗
    showAddRewardPunishDialog() {
      this.rewardPunishForm = {
        policyType: 'REWARD',
        rewardPunishItemId: null,
        amount: 0
      }
      this.addRewardPunishDialogVisible = true
      this.$nextTick(() => {
        if (this.$refs.rewardPunishForm) {
          this.$refs.rewardPunishForm.clearValidate()
        }
      })
    },
    // 选中不同奖惩项时同步表单信息
    onRewardPunishItemChange(itemId) {
      if (!itemId) {
        this.rewardPunishForm.amount = 0
        return
      }
      const selected = this.rewardPunishItemList.find((item) => item.id === itemId)
      if (!selected) return
      // 优先采用后端配置的默认金额
      const defaultAmount = Number(selected.score || selected.amount || selected.originalScore || 0)
      this.rewardPunishForm.amount = defaultAmount
      // 如果奖惩项本身包含类型,与当前选择保持一致
      if (selected.policyType) {
        this.rewardPunishForm.policyType = selected.policyType
      }
    },
    // 确认添加奖惩
    confirmAddRewardPunish() {
      this.$refs.rewardPunishForm.validate((valid) => {
        if (valid) {
          const selectedItem = this.rewardPunishItemList.find(
            (item) => item.id === this.rewardPunishForm.rewardPunishItemId
          )
          if (selectedItem) {
            const originAmount = Number(this.rewardPunishForm.amount) || 0
            // 惩罚金额按负数处理,奖励金额保持正数
            const signedAmount =
              this.rewardPunishForm.policyType === 'PUNISH' ? -Math.abs(originAmount) : Math.abs(originAmount)
            this.auditForm.rewardPunishList.push({
              type: this.rewardPunishForm.policyType, // REWARD 或 PUNISH
              policyType: this.rewardPunishForm.policyType,
              itemKey: this.rewardPunishForm.rewardPunishItemId, // 奖惩项的 id
              rewardPunishItemId: this.rewardPunishForm.rewardPunishItemId,
              name: selectedItem.name,
              amount: signedAmount
            })
            this.addRewardPunishDialogVisible = false
          }
        }
      })
    },
    // 删除奖惩项
    removeRewardPunish(index) {
      this.auditForm.rewardPunishList.splice(index, 1)
    },
    // 提交审核
    async submitAudit() {
      this.$refs.auditForm.validate(async (valid) => {
        if (valid) {
          try {
            this.auditLoading = true

            // 确保 performanceContents 已更新
            if (this.auditForm.performanceTypeId && this.auditForm.performanceContents.length === 0) {
              this.onPerformanceTypeChange(this.auditForm.performanceTypeId)
            }

            // 将奖惩信息转换为 performanceContents 格式
            const rewardPerformanceContents = this.auditForm.rewardPunishList.map((reward) => ({
              calcFactor: 100,
              calcScore: reward.amount, // 奖惩金额作为计算值
              calcType: 2,
              dataType: 0,
              id: '',
              originalCalcScore: reward.amount,
              performanceType: 2, // 2:其他绩效(奖惩)
              providerScore: reward.amount,
              scale: 1,
              score: reward.amount,
              standard: reward.remark || '', // 备注作为标准
              typeCount: 1,
              typeId: reward.itemKey || reward.rewardPunishItemId, // 奖惩项的 id
              typeName: reward.name // 奖惩项的名称
            }))

            // 合并绩效值和奖惩信息到 performanceContents
            const allPerformanceContents = [...this.auditForm.performanceContents, ...rewardPerformanceContents]

            const params = {
              orderNo: this.detailInfo.orderNo || this.orderNo,
              memo: this.auditForm.memo || '',
              performanceContents: allPerformanceContents
            }

            // 处理图片参数
            if (this.auditForm.approveFileUrls && this.auditForm.approveFileUrls.length) {
              params.approveFileUrls = this.auditForm.approveFileUrls
                .map((img) => (typeof img === 'string' ? img : img.url || img))
                .filter(Boolean)
            }

            await orderApprove(params)
            this.$message.success('审核提交成功')
            // 重新获取详情
            await this.getOrderDetail()
            // 重置表单
            this.resetAuditForm()
          } catch (error) {
            this.$message.error(error.errMsg || '审核提交失败')
          } finally {
            this.auditLoading = false
          }
        }
      })
    },
    // 取消审核
    cancelAudit() {
      this.resetAuditForm()
    },
    // 重置审核表单
    resetAuditForm() {
      this.auditForm = {
        performanceTypeId: '',
        performanceContents: [],
        rewardPunishList: [],
        memo: '',
        approveFileUrls: []
      }
      if (this.$refs.auditForm) {
        this.$refs.auditForm.clearValidate()
      }
    },
    formatDate(value, format = 'YYYY-MM-DD HH:mm:ss') {
      if (!value) {
        return '--'
      }
      const parsed = dayjs(Number(value) || value)
      return parsed.isValid() ? parsed.format(format) : '--'
    }
  }
}
</script>

<style scoped lang="scss">
.app-container {
  box-sizing: border-box;
  padding: 20px;
  background-color: #fff;
  border-radius: 20px;
  height: auto !important;
}

// 页头内容样式
.header-content {
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 100%;
  gap: 24px;
}

.header-left {
  display: flex;
  align-items: center;
  gap: 16px;
}

.order-title {
  font-size: 18px;
  font-weight: 600;
  color: #303133;
}

.header-tags {
  display: flex;
  align-items: center;
  gap: 10px;

  .performance-amount {
    font-size: 18px;
    font-weight: 600;
    color: #67c23a;
    margin: 0 10px;
  }
}
/deep/ .el-page-header {
  position: relative;
}
.header-actions {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-shrink: 0;
  position: absolute;
  right: 0;
  .el-button + .el-button {
    margin-left: 0;
  }
}

// 信息区块
.info-section {
  margin-top: 24px;
  padding: 20px;
  background: #fafafa;
  border-radius: 8px;
  border: 1px solid #e8eaec;

  .section-title {
    font-size: 16px;
    font-weight: 600;
    color: #303133;
    margin-bottom: 20px;
    padding-bottom: 12px;
    border-bottom: 2px solid #409eff;
    display: flex;
    align-items: center;

    i {
      margin-right: 8px;
      color: #409eff;
      font-size: 18px;
    }

    .expand-btn {
      margin-left: auto;
      padding: 0;
      font-size: 14px;

      i {
        margin-left: 4px;
        font-size: 12px;
      }
    }
  }

  // el-descriptions 样式优化
  ::v-deep .el-descriptions {
    .el-descriptions-item__label {
      font-weight: 500;
      color: #606266;
      background-color: #fafafa;
      width: 140px;
    }

    .el-descriptions-item__content {
      color: #303133;
      background-color: #fff;
      word-break: break-all;
    }
  }
}

// 按钮区域
.form-buttons {
  text-align: center;
  margin-top: 40px;
  padding-top: 30px;
  border-top: 1px solid #ebeef5;
}

.cancel-btn {
  background-color: #f5f7fa;
  border-color: #dcdfe6;
  color: #606266;
  padding: 12px 30px;
  font-size: 14px;
  border-radius: 6px;
  margin-right: 15px;
  transition: all 0.3s ease;

  &:hover {
    background-color: #e4e7ed;
    border-color: #c0c4cc;
    color: #303133;
  }
}

.confirm-btn {
  background: linear-gradient(135deg, #409eff, #66b1ff);
  border: none;
  padding: 12px 30px;
  font-size: 14px;
  border-radius: 6px;
  transition: all 0.3s ease;

  &:hover {
    background: linear-gradient(135deg, #66b1ff, #409eff);
    transform: translateY(-1px);
    box-shadow: 0 4px 12px rgba(64, 158, 255, 0.3);
  }
}

// 分割线样式
.el-divider {
  margin: 20px 0;
}

// 审核操作样式
::v-deep .el-form-item__label {
  .el-form-item.is-required .el-form-item__label::before {
    color: #f56c6c;
  }
}

.performance-select-group {
  display: flex;
  align-items: center;
  gap: 20px;

  .current-performance {
    color: #606266;
    font-size: 14px;
  }
}

.performance-input-group {
  display: flex;
  align-items: center;
  gap: 20px;

  .current-performance {
    color: #606266;
    font-size: 14px;
  }
}

.reward-punish-list {
  .reward-punish-item {
    display: flex;
    align-items: center;
    gap: 15px;
    padding: 10px;
    margin-bottom: 10px;
    background: #f5f7fa;
    border-radius: 4px;

    .item-type {
      padding: 2px 8px;
      color: #fff;
      border-radius: 2px;
      font-size: 12px;

      &.type-reward {
        background: #67c23a;
      }

      &.type-punish {
        background: #f56c6c;
      }
    }

    .item-name {
      flex: 1;
      color: #303133;
    }

    .item-amount {
      font-weight: 600;

      &.amount-plus {
        color: #67c23a;
      }

      &.amount-minus {
        color: #f56c6c;
      }
    }
  }
}

.final-performance {
  display: flex;
  align-items: center;
  gap: 10px;

  .final-amount {
    font-size: 24px;
    font-weight: 600;
    color: #409eff;
  }

  .calculation-tip {
    font-size: 12px;
    color: #909399;
  }
}

.upload-tips {
  margin-top: 8px;
  font-size: 12px;
  color: #909399;
}

.audit-buttons {
  margin-top: 30px;
  text-align: center;
  padding-top: 20px;
  border-top: 1px solid #ebeef5;

  .el-button {
    margin: 0 10px;
    padding: 12px 30px;
  }
}
</style>
