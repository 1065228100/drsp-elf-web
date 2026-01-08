<!-- 创建/编辑排班计划 -->
<template>
  <div class="app-container" v-loading="pageLoading">
    <!-- 抬头标题 -->
    <el-page-header title="" :content="planId ? '修改排班计划' : '创建排班计划'" @back="goBack" />

    <el-divider></el-divider>
    <el-form ref="form" :model="form" :rules="rules" :disabled="disabled" label-width="140px" class="project-form">
      <!-- 计划名称 -->
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="计划名称" prop="planName">
            <el-input
              clearable
              v-model="form.planName"
              placeholder="请输入排班计划名称"
              maxlength="50"
              show-word-limit
            ></el-input>
          </el-form-item>
        </el-col>
      </el-row>

      <!-- 选择值守中心 -->
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="选择值守中心" prop="centerId">
            <el-select
              filterable
              clearable
              v-model="form.centerId"
              @change="changeDutyCenter"
              placeholder="请选择值守中心"
              class="full-width"
            >
              <el-option :label="item.name" :value="item.id" v-for="item in dutyCenterList" :key="item.id" />
            </el-select>
          </el-form-item>
        </el-col>
      </el-row>

      <!-- 勾选工位 -->
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="勾选工位" prop="stationIds">
            <div class="scope-selector">
              <el-link
                type="primary"
                :disabled="disabled || !form.centerId"
                @click="selectWorkstations"
                class="scope-link"
              >
                {{ form.stationIds.length ? `已选择${form.stationIds.length}个工位` : '选择工位' }}
              </el-link>
              <span class="hint-text" v-if="!form.centerId">请先选择值守中心</span>
            </div>
          </el-form-item>
        </el-col>
      </el-row>

      <!-- 开始时间和结束时间 -->
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="开始时间" prop="startDate">
            <el-date-picker
              v-model="form.startDate"
              type="date"
              placeholder="请选择开始时间"
              value-format="timestamp"
              class="full-width"
              @change="handleStartDateChange"
            ></el-date-picker>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="结束时间" prop="endDate">
            <el-date-picker
              v-model="form.endDate"
              type="date"
              placeholder="请选择结束时间"
              value-format="timestamp"
              class="full-width"
              :picker-options="endDatePickerOptions"
              @change="handleEndDateChange"
            ></el-date-picker>
          </el-form-item>
        </el-col>
      </el-row>

      <!-- 排班计划组列表 -->
      <el-divider content-position="left">
        <span style="font-size: 16px; font-weight: 600">排班计划组</span>
      </el-divider>

      <div v-for="(group, index) in form.dutyPlanGroupItems" :key="index" class="plan-group-card">
        <div class="plan-group-header">
          <span class="plan-group-title">排班计划组 {{ index + 1 }}</span>
          <el-button
            type="danger"
            size="mini"
            icon="el-icon-delete"
            @click="removeGroup(index)"
            :disabled="disabled || form.dutyPlanGroupItems.length === 1"
          >
            删除
          </el-button>
        </div>

        <div class="plan-group-content">
          <!-- 班次方案 -->
          <el-row :gutter="20">
            <el-col :span="12">
              <el-form-item
                label="班次方案"
                :prop="`dutyPlanGroupItems.${index}.schemeId`"
                :rules="[{ required: true, message: '请选择班次方案', trigger: 'change' }]"
              >
                <div class="input-with-btn">
                  <el-select
                    filterable
                    clearable
                    v-model="group.schemeId"
                    placeholder="请选择班次方案"
                    class="full-width"
                  >
                    <el-option :label="item.name" :value="item.id" v-for="item in shiftPlanList" :key="item.id" />
                  </el-select>
                  <!-- <el-button
                    type="primary"
                    icon="el-icon-search"
                    circle
                    size="small"
                    class="action-btn"
                    @click="viewShiftPlan(group.schemeId)"
                  ></el-button> -->
                </div>
              </el-form-item>
            </el-col>
          </el-row>

          <!-- 绩效方案 -->
          <el-row :gutter="20">
            <el-col :span="12">
              <el-form-item
                label="绩效方案"
                :prop="`dutyPlanGroupItems.${index}.performanceTypeId`"
                :rules="[{ required: true, message: '请选择绩效方案', trigger: 'change' }]"
              >
                <div class="input-with-btn">
                  <el-select
                    filterable
                    clearable
                    v-model="group.performanceTypeId"
                    placeholder="请选择绩效方案"
                    class="full-width"
                  >
                    <el-option :label="item.name" :value="item.id" v-for="item in performancePlanList" :key="item.id" />
                  </el-select>
                  <!-- <el-button
                    type="primary"
                    icon="el-icon-search"
                    circle
                    size="small"
                    class="action-btn"
                    @click="viewPerformancePlan(group.performanceTypeId)"
                  ></el-button> -->
                </div>
              </el-form-item>
            </el-col>
          </el-row>

          <!-- 排班时间类型 -->
          <el-row :gutter="20">
            <el-col :span="12">
              <el-form-item
                label="排班时间类型"
                :prop="`dutyPlanGroupItems.${index}.rosterType`"
                :rules="[{ required: true, message: '请选择排班时间类型', trigger: 'change' }]"
              >
                <el-select
                  v-model="group.rosterType"
                  placeholder="请选择排班时间类型"
                  @change="handleRosterTypeChange(index)"
                  class="full-width"
                >
                  <el-option label="按星期设置" value="WEEK" />
                  <el-option label="按日期设置(优先级最高)" value="DATE" />
                </el-select>
              </el-form-item>
            </el-col>
          </el-row>

          <!-- 排班范围 - 按星期 -->
          <el-row :gutter="20" v-if="group.rosterType === 'WEEK'">
            <el-col :span="12">
              <el-form-item
                label="排班范围"
                :prop="`dutyPlanGroupItems.${index}.rosterRange`"
                :rules="[{ required: true, message: '请选择排班范围', trigger: 'change', type: 'array', min: 1 }]"
              >
                <el-select
                  v-model="group.rosterRange"
                  multiple
                  placeholder="请选择排班星期（可多选）"
                  class="full-width"
                >
                  <el-option label="周一" value="MONDAY" />
                  <el-option label="周二" value="TUESDAY" />
                  <el-option label="周三" value="WEDNESDAY" />
                  <el-option label="周四" value="THURSDAY" />
                  <el-option label="周五" value="FRIDAY" />
                  <el-option label="周六" value="SATURDAY" />
                  <el-option label="周日" value="SUNDAY" />
                </el-select>
                <div class="hint-text">请选择需要排班的星期，可多选</div>
              </el-form-item>
            </el-col>
          </el-row>

          <!-- 排班范围 - 按日期 -->
          <el-row :gutter="20" v-if="group.rosterType === 'DATE'">
            <el-col :span="12">
              <el-form-item
                label="排班日期"
                :prop="`dutyPlanGroupItems.${index}.rosterRange`"
                :rules="[{ required: true, message: '请选择排班日期', trigger: 'change', type: 'array', min: 1 }]"
              >
                <el-date-picker
                  v-model="group.rosterRange"
                  type="dates"
                  placeholder="请选择排班日期（可多选）"
                  value-format="yyyy-MM-dd"
                  class="full-width"
                  :picker-options="getDateRangePickerOptions(index)"
                ></el-date-picker>
                <div class="hint-text">请在开始和结束时间范围内选择排班日期，可多选</div>
              </el-form-item>
            </el-col>
          </el-row>
        </div>
      </div>

      <!-- 添加排班计划组按钮 -->
      <el-row>
        <el-col :span="24">
          <el-button
            type="primary"
            icon="el-icon-plus"
            @click="addGroup"
            :disabled="disabled || !form.centerId"
            style="width: 100%; margin-bottom: 20px"
          >
            添加排班计划组
          </el-button>
        </el-col>
      </el-row>

      <!-- 排班备注 -->
      <el-form-item label="排班备注">
        <el-input
          type="textarea"
          :rows="3"
          v-model="form.remark"
          placeholder="请输入排班备注（选填）"
          maxlength="500"
          show-word-limit
          class="full-width"
        ></el-input>
      </el-form-item>
    </el-form>

    <!-- 按钮 -->
    <div class="form-buttons">
      <el-button @click="goBack" class="cancel-btn">取消</el-button>
      <!-- 已发布状态显示停用按钮 -->
      <el-button
        type="warning"
        v-if="planStatus === 1"
        @click="handleUnpublish"
        :loading="pageLoading"
        class="unpublish-btn"
      >
        停用
      </el-button>
      <!-- 非已发布状态显示编辑/提交按钮 -->
      <template v-else>
        <el-button type="primary" v-if="disabled && planStatus !== 1" @click="disabled = false" class="confirm-btn">
          编辑
        </el-button>
        <el-button type="primary" v-else @click="submitForm" class="confirm-btn">
          {{ planId ? '修改排班计划' : '创建排班计划' }}
        </el-button>
      </template>
    </div>

    <!-- 工位选择器对话框 -->
    <el-dialog
      title="选择工位"
      :visible.sync="workstationDialogVisible"
      width="600px"
      custom-class="contentSettingDialog"
    >
      <div class="workstation-dialog-content">
        <div class="workstation-dialog-header">
          <el-checkbox :indeterminate="isIndeterminate" v-model="checkAll" @change="handleCheckAllChange">
            全选
          </el-checkbox>
          <span class="selected-count">已选择 {{ selectedWorkstations.length }} / {{ workstationList.length }}</span>
        </div>
        <div class="workstation-list">
          <el-checkbox-group v-model="selectedWorkstations">
            <el-checkbox v-for="item in workstationList" :key="item.id" :label="item.id">
              {{ item.name }}
            </el-checkbox>
          </el-checkbox-group>
        </div>
      </div>
      <span slot="footer" class="dialog-footer">
        <el-button @click="workstationDialogVisible = false">取 消</el-button>
        <el-button type="primary" @click="confirmWorkstations">确 定</el-button>
      </span>
    </el-dialog>
  </div>
</template>

<script>
import {
  dutyPlanCreate,
  dutyPlanModify,
  dutyPlanDetail,
  dutyPlanUnpublish,
  getDutyCenterList,
  getDutyStationList,
  dutySchemeListWithCenterId
} from '@/apis/settlementCenter'
import ApiOrder from '@/apis/order'

export default {
  name: 'schedulePlanForm',
  components: {},
  props: {},
  data() {
    return {
      form: {
        planName: '',
        centerId: '',
        providerId: '', // 所属组织ID
        stationIds: [],
        startDate: '',
        endDate: '',
        dutyPlanGroupItems: [],
        remark: ''
      },
      rules: {
        planName: [{ required: true, message: '请输入排班计划名称', trigger: 'blur' }],
        centerId: [{ required: true, message: '请选择值守中心', trigger: 'change' }],
        stationIds: [
          {
            required: true,
            message: '请选择工位',
            trigger: 'change',
            validator: (rule, value, callback) => {
              if (!value || value.length === 0) {
                callback(new Error('请选择工位'))
              } else {
                callback()
              }
            }
          }
        ],
        startDate: [{ required: true, message: '请选择开始时间', trigger: 'change' }],
        endDate: [{ required: true, message: '请选择结束时间', trigger: 'change' }]
      },
      dutyCenterList: [], // 值守中心列表
      workstationList: [], // 工位列表
      shiftPlanList: [], // 班次方案列表
      performancePlanList: [], // 绩效方案列表
      workstationDialogVisible: false,
      selectedWorkstations: [],
      checkAll: false, // 全选状态
      pageLoading: false,
      disabled: false,
      planStatus: null, // 计划状态：0-待发布，1-已发布，2-已停用
      endDatePickerOptions: {
        disabledDate: (time) => {
          if (this.form.startDate) {
            // startDate 是时间戳（毫秒），直接比较
            return time.getTime() < this.form.startDate
          }
          return false
        }
      }
    }
  },
  computed: {
    // 计划id
    planId() {
      return this.$route.query.planId || ''
    },
    // 半选状态（部分选中）
    isIndeterminate() {
      const checkedCount = this.selectedWorkstations.length
      return checkedCount > 0 && checkedCount < this.workstationList.length
    }
  },
  watch: {
    // 监听选中项变化，更新全选状态
    selectedWorkstations: {
      handler() {
        this.updateCheckAllStatus()
      },
      deep: true
    }
  },
  created() {
    this.getDutyCenterList()
    this.getPerformancePlanList()
    // 创建模式下，初始化一个默认的排班计划组
    if (!this.planId) {
      this.addGroup()
    }
  },
  mounted() {
    if (this.planId) {
      this.getPlanDetail()
    } else {
      this.disabled = false
    }
  },
  methods: {
    goBack() {
      this.resetForm()
      this.$router.go(-1)
    },
    // 获取值守中心列表
    async getDutyCenterList() {
      try {
        const result = await getDutyCenterList({ includeChildAll: true })
        // 将接口返回的数据映射为 { id, name, providerId } 格式，保留providerId
        if (result && Array.isArray(result)) {
          this.dutyCenterList = result.map((item) => ({
            id: item.centerId,
            name: item.centerName,
            providerId: item.providerId
          }))
        } else {
          this.dutyCenterList = []
        }
      } catch (error) {
        this.$message.error(error.errMsg || '获取值守中心列表失败')
        this.dutyCenterList = []
      }
    },
    // 改变值守中心
    changeDutyCenter(value) {
      // 清空工位、日期和所有组的数据
      this.form.stationIds = []
      this.form.startDate = ''
      this.form.endDate = ''
      this.form.dutyPlanGroupItems = []
      // 重新添加一个空组
      this.addGroup()

      if (value) {
        // 根据选中的centerId找到对应的center对象，获取providerId
        const selectedCenter = this.dutyCenterList.find((item) => item.id === value)
        if (selectedCenter && selectedCenter.providerId) {
          this.form.providerId = selectedCenter.providerId
        }
        this.getWorkstationList(value)
        this.getShiftPlanList(value)
      } else {
        this.form.providerId = ''
        this.shiftPlanList = []
      }
    },
    // 获取工位列表
    async getWorkstationList(centerId) {
      if (!centerId) {
        this.workstationList = []
        return
      }
      try {
        const result = await getDutyStationList({ centerId, status: 1 })
        // 将接口返回的数据映射为 { id, name } 格式
        // 接口返回字段：stationId, stationName
        if (result && Array.isArray(result)) {
          this.workstationList = result.map((item) => ({
            id: item.stationId,
            name: item.stationName
          }))
        } else {
          this.workstationList = []
        }
      } catch (error) {
        this.$message.error(error.errMsg || '获取工位列表失败')
        this.workstationList = []
      }
    },
    // 选择工位
    selectWorkstations() {
      if (!this.form.centerId) {
        this.$message.error('请先选择值守中心')
        return
      }
      this.selectedWorkstations = [...this.form.stationIds]
      this.updateCheckAllStatus()
      this.workstationDialogVisible = true
    },
    // 确认选择工位
    confirmWorkstations() {
      this.form.stationIds = [...this.selectedWorkstations]
      this.workstationDialogVisible = false
    },
    // 全选/取消全选
    handleCheckAllChange(val) {
      if (val) {
        // 全选
        this.selectedWorkstations = this.workstationList.map((item) => item.id)
      } else {
        // 取消全选
        this.selectedWorkstations = []
      }
    },
    // 更新全选状态
    updateCheckAllStatus() {
      const checkedCount = this.selectedWorkstations.length
      this.checkAll = checkedCount === this.workstationList.length && this.workstationList.length > 0
    },
    // 获取班次方案列表
    async getShiftPlanList(centerId) {
      if (!centerId) {
        this.shiftPlanList = []
        return
      }
      try {
        const result = await dutySchemeListWithCenterId(centerId)
        // 将接口返回的数据映射为 { id, name } 格式
        if (result && Array.isArray(result)) {
          this.shiftPlanList = result.map((item) => ({
            id: item.id || item.schemeId,
            name: item.name || item.schemeName
          }))
        } else {
          this.shiftPlanList = []
        }
      } catch (error) {
        this.$message.error(error.errMsg || '获取班次方案列表失败')
        this.shiftPlanList = []
      }
    },
    // 查看班次方案
    // viewShiftPlan(schemeId) {
    //   if (!schemeId) {
    //     this.$message.warning('请先选择班次方案')
    //     return
    //   }
    //   // TODO: 跳转到班次方案详情页或弹窗显示
    //   this.$message.info('查看班次方案详情')
    // },
    // 获取绩效方案列表
    async getPerformancePlanList() {
      try {
        const res = await ApiOrder.performanceTypeList({
          orderType: '6',
          type: 0
        })
        if (res && res.result) {
          this.performancePlanList = res.result.map((item) => ({
            id: item.id,
            name: item.name
          }))
        } else {
          this.performancePlanList = []
        }
      } catch (error) {
        this.$message.error(error.errMsg || '获取绩效方案列表失败')
        this.performancePlanList = []
      }
    },
    // 查看绩效方案
    // viewPerformancePlan(performanceTypeId) {
    //   if (!performanceTypeId) {
    //     this.$message.warning('请先选择绩效方案')
    //     return
    //   }
    //   // TODO: 跳转到绩效方案详情页或弹窗显示
    //   this.$message.info('查看绩效方案详情')
    // },
    // 添加排班计划组
    addGroup() {
      this.form.dutyPlanGroupItems.push({
        schemeId: '',
        performanceTypeId: '',
        rosterRange: [],
        rosterType: ''
      })
    },
    // 删除排班计划组
    removeGroup(index) {
      this.$confirm('确定要删除该排班计划组吗？', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      })
        .then(() => {
          this.form.dutyPlanGroupItems.splice(index, 1)
          this.$message.success('删除成功')
        })
        .catch(() => {})
    },
    // 切换排班时间类型
    handleRosterTypeChange(groupIndex) {
      // 切换类型时清空排班范围
      this.form.dutyPlanGroupItems[groupIndex].rosterRange = []
    },
    // 处理开始日期变化
    handleStartDateChange() {
      // 如果结束日期早于开始日期，清空结束日期
      if (this.form.endDate && this.form.startDate) {
        // startDate 和 endDate 都是时间戳（毫秒），直接比较
        if (this.form.endDate < this.form.startDate) {
          this.form.endDate = ''
        }
      }
      // 如果已选择排班日期，过滤掉不在范围内的日期
      this.form.dutyPlanGroupItems.forEach((group, index) => {
        if (group.rosterType === 'DATE' && group.rosterRange.length > 0) {
          this.filterRosterRange(index)
        }
      })
    },
    // 处理结束日期变化
    handleEndDateChange() {
      // 如果已选择排班日期，过滤掉不在范围内的日期
      this.form.dutyPlanGroupItems.forEach((group, index) => {
        if (group.rosterType === 'DATE' && group.rosterRange.length > 0) {
          this.filterRosterRange(index)
        }
      })
    },
    // 过滤排班日期范围
    filterRosterRange(groupIndex) {
      const group = this.form.dutyPlanGroupItems[groupIndex]
      if (this.form.startDate && this.form.endDate) {
        // startDate 和 endDate 都是时间戳（毫秒）
        const startTime = this.form.startDate
        const endTime = this.form.endDate
        group.rosterRange = group.rosterRange.filter((date) => {
          // rosterRange 中的日期可能是字符串格式（yyyy-MM-dd），需要转换为时间戳进行比较
          const dateTime = typeof date === 'string' ? new Date(date).getTime() : date
          return dateTime >= startTime && dateTime <= endTime
        })
      }
    },
    // 获取排班日期范围选择器配置
    getDateRangePickerOptions(groupIndex) {
      return {
        disabledDate: (time) => {
          if (this.form.startDate && this.form.endDate) {
            // startDate 和 endDate 都是时间戳（毫秒），直接比较
            const startTime = this.form.startDate
            const endTime = this.form.endDate
            const currentTime = time.getTime()
            return currentTime < startTime || currentTime > endTime
          } else if (this.form.startDate) {
            return time.getTime() < this.form.startDate
          } else if (this.form.endDate) {
            return time.getTime() > this.form.endDate
          }
          return false
        }
      }
    },
    // 提交表单
    submitForm() {
      this.$refs.form.validate(async (valid) => {
        if (valid) {
          try {
            this.pageLoading = true

            // 构建提交数据
            const submitData = {
              planName: this.form.planName,
              centerId: this.form.centerId,
              endDate: this.form.endDate,
              startDate: this.form.startDate,
              stationIds: this.form.stationIds,
              providerId: this.form.providerId,
              dutyPlanGroupItems: this.form.dutyPlanGroupItems.map((group) => ({
                schemeId: group.schemeId,
                performanceTypeId: group.performanceTypeId,
                rosterRange: group.rosterRange,
                rosterType: group.rosterType
              })),
              memo: this.form.remark
            }

            // 如果有 planId，调用修改接口；否则调用创建接口
            if (this.planId) {
              submitData.planId = this.planId
              await dutyPlanModify(submitData)
              this.$message.success('修改排班计划成功！')
            } else {
              await dutyPlanCreate(submitData)
              this.$message.success('创建排班计划成功！')
            }
            this.goBack()
          } catch (error) {
            this.$message.error(error.errMsg || '操作失败')
          } finally {
            this.pageLoading = false
          }
        }
      })
    },
    // 获取排班计划详情
    async getPlanDetail() {
      if (!this.planId) {
        return
      }
      try {
        this.pageLoading = true
        const res = await dutyPlanDetail(this.planId)

        if (res) {
          // 获取计划状态：0-待发布，1-已发布，2-已停用
          this.planStatus = res.status !== undefined ? res.status : null

          // 如果已发布（status === 1），禁用编辑且不允许切换
          if (this.planStatus === 1) {
            this.disabled = true
          } else {
            this.disabled = true // 默认查看模式，可以点击编辑按钮切换
          }

          // 填充表单数据
          this.form.planName = res.planName || ''
          this.form.centerId = res.centerId || ''
          // 将后端返回的日期转换为时间戳格式
          // 如果后端返回的是时间戳（数字），直接使用；如果是字符串，转换为时间戳
          this.form.startDate = res.startDate
          // ? typeof res.startDate === 'number'
          //   ? res.startDate
          //   : new Date(res.startDate).getTime()
          // : ''
          this.form.endDate = res.endDate
          // ? typeof res.endDate === 'number'
          //   ? res.endDate
          //   : new Date(res.endDate).getTime()
          // : ''
          this.form.remark = res.memo || ''

          // 填充工位ID列表
          if (res.stations && res.stations.length > 0) {
            this.form.stationIds = res.stations
              .map((station) => {
                // 兼容不同的数据结构：可能是对象（有id字段）或字符串
                if (typeof station === 'string') {
                  return station
                }
                return station.id || station.stationId || station
              })
              .filter(Boolean)
          } else {
            this.form.stationIds = []
          }

          // 如果存在 centerId，获取工位列表和班次方案列表用于显示（无论是否有工位数据）
          if (this.form.centerId) {
            // 根据centerId找到对应的center对象，获取providerId
            const selectedCenter = this.dutyCenterList.find((item) => item.id === this.form.centerId)
            if (selectedCenter && selectedCenter.providerId) {
              this.form.providerId = selectedCenter.providerId
            } else if (res.providerId) {
              // 如果详情中有providerId，也使用它
              this.form.providerId = res.providerId
            }
            await this.getWorkstationList(this.form.centerId)
            await this.getShiftPlanList(this.form.centerId)
          }

          // 填充排班计划组列表
          if (res.dutyPlanGroupItems && res.dutyPlanGroupItems.length > 0) {
            this.form.dutyPlanGroupItems = res.dutyPlanGroupItems.map((item) => ({
              schemeId: item.schemeId || '',
              performanceTypeId: item.performanceTypeId || '',
              rosterType: item.rosterType || '',
              rosterRange: item.rosterRange || []
            }))
          } else {
            // 如果没有数据，至少保留一个空组
            this.form.dutyPlanGroupItems = []
            this.addGroup()
          }
        }
      } catch (error) {
        this.$message.error(error.errMsg || '获取排班计划详情失败')
        // 获取失败时返回上一页
        this.goBack()
      } finally {
        this.pageLoading = false
      }
    },
    // 停用排班计划
    async handleUnpublish() {
      if (!this.planId) {
        return
      }
      try {
        await this.$confirm('确定要停用该排班计划吗？', '提示', {
          confirmButtonText: '确定',
          cancelButtonText: '取消',
          type: 'warning'
        })

        this.pageLoading = true
        await dutyPlanUnpublish(this.planId)
        this.$message.success('停用成功')
        // 停用后返回上一页
        this.goBack()
      } catch (error) {
        if (error !== 'cancel') {
          this.$message.error(error.errMsg || '停用失败')
        }
      } finally {
        this.pageLoading = false
      }
    },
    // 重置表单
    resetForm() {
      this.$refs.form && this.$refs.form.resetFields()
    }
  }
}
</script>

<style scoped>
.app-container {
  box-sizing: border-box;
  padding: 20px;
  background-color: #fff;
  border-radius: 20px;
  height: auto !important;
}

.create-page {
  background: #fff;
  padding: 30px 35px;
  border-radius: 12px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
  border: 1px solid #e8eaec;
  width: 100%;
}

.project-form {
  margin-top: 20px;
  max-width: 1400px;
}

/* 表单整体行距 */
.el-form-item {
  margin-bottom: 24px;
}

/* 必填字段标识 */
.el-form-item.is-required .el-form-item__label::before {
  content: '*';
  color: #f56c6c;
  margin-right: 4px;
}

/* 输入框、下拉、日期统一高度和样式 */
.full-width {
  width: 100%;
}

.el-input,
.el-select,
.el-date-picker {
  width: 100%;
}

.el-input__inner,
.el-select .el-input__inner,
.el-date-editor .el-input__inner {
  height: 40px;
  line-height: 40px;
  border-radius: 6px;
  border: 1px solid #dcdfe6;
  transition: all 0.3s ease;
}

.el-input__inner:focus,
.el-select .el-input__inner:focus,
.el-date-editor .el-input__inner:focus {
  border-color: #409eff;
  box-shadow: 0 0 0 2px rgba(64, 158, 255, 0.2);
}

/* 带按钮的输入框 */
.input-with-btn {
  display: flex;
  align-items: center;
  gap: 10px;
}

.input-with-btn .el-select {
  flex: 1;
}

.action-btn {
  flex-shrink: 0;
}

/* 签订机构选择器 */
.scope-selector {
  position: relative;
  display: flex;
  align-items: center;
}

.scope-link {
  font-weight: 500;
  color: #409eff;
  cursor: pointer;
  transition: color 0.3s ease;
}

/* 提示文本 */
.hint-text {
  font-size: 12px;
  color: #999;
  margin-top: 5px;
  margin-left: 10px;
}

/* 文本域样式 */
.el-textarea .el-textarea__inner {
  border-radius: 6px;
  border: 1px solid #dcdfe6;
  transition: all 0.3s ease;
  resize: vertical;
}

.el-textarea .el-textarea__inner:focus {
  border-color: #409eff;
  box-shadow: 0 0 0 2px rgba(64, 158, 255, 0.2);
}

/* 按钮区域 */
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
}

.cancel-btn:hover {
  background-color: #e4e7ed;
  border-color: #c0c4cc;
  color: #303133;
}

.confirm-btn {
  background: linear-gradient(135deg, #409eff, #66b1ff);
  border: none;
  padding: 12px 30px;
  font-size: 14px;
  border-radius: 6px;
  transition: all 0.3s ease;
}

.confirm-btn:hover {
  background: linear-gradient(135deg, #66b1ff, #409eff);
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(64, 158, 255, 0.3);
}

.unpublish-btn {
  background: linear-gradient(135deg, #e6a23c, #f0a020);
  border: none;
  padding: 12px 30px;
  font-size: 14px;
  border-radius: 6px;
  margin-right: 15px;
  transition: all 0.3s ease;
  color: #fff;
}

.unpublish-btn:hover {
  background: linear-gradient(135deg, #f0a020, #e6a23c);
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(230, 162, 60, 0.3);
}

/* 日期选择器样式 */
.el-date-editor {
  width: 100%;
}

.el-date-editor .el-range-separator {
  color: #909399;
}

/* 对话框内复选框组样式 */
.el-checkbox-group {
  display: flex;
  flex-direction: column;
  gap: 10px;
  max-height: 400px;
  overflow-y: auto;
}

.el-checkbox {
  margin-right: 0;
}

/* 排班计划组卡片样式 */
.plan-group-card {
  border: 1px solid #e8eaec;
  border-radius: 8px;
  margin-bottom: 20px;
  background: #fafafa;
  overflow: hidden;
}

.plan-group-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 15px 20px;
  background: linear-gradient(135deg, #409eff, #66b1ff);
  color: #fff;
}

.plan-group-title {
  font-size: 16px;
  font-weight: 600;
}

.plan-group-content {
  padding: 20px;
  background: #fff;
}

/* 工位选择弹窗样式 */
.workstation-dialog-content {
  max-height: 500px;
  display: flex;
  flex-direction: column;
}

.workstation-dialog-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 10px 0;
  border-bottom: 1px solid #ebeef5;
  margin-bottom: 15px;
}

.workstation-dialog-header .el-checkbox {
  font-weight: 500;
}

.selected-count {
  font-size: 14px;
  color: #606266;
}

.workstation-list {
  flex: 1;
  overflow-y: auto;
  max-height: 400px;
}

.workstation-list .el-checkbox-group {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.workstation-list .el-checkbox {
  margin-right: 0;
  padding: 8px 0;
}
</style>
