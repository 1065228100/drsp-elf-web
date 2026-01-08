<!-- 排班计划列表 -->
<template>
  <div class="main-page contentSetting schedulePlanList">
    <div style="display: flex">
      <div class="page-content">
        <PageTitle :title="`排班计划管理（${total}）`">
          <el-button type="primary" @click="goToAddPlan">
            <i class="el-icon-plus"></i>
            创建排班计划
          </el-button>
        </PageTitle>
        <!-- 分割线 -->
        <el-divider></el-divider>
        <!-- 搜索筛选区域 -->
        <div class="flex-space-between" style="white-space: nowrap">
          <el-form :model="listQuery" ref="queryRef" :inline="true" size="small">
            <el-form-item label="">
              <el-input v-model="listQuery.planCode" placeholder="请输入计划编号" clearable filterable />
            </el-form-item>
            <el-form-item label="">
              <el-select v-model="listQuery.dutyCenterId" placeholder="请选择值守中心" clearable filterable>
                <el-option v-for="item in dutyCenterList" :key="item.id" :label="item.name" :value="item.id" />
              </el-select>
            </el-form-item>
            <el-form-item label="">
              <el-select v-model="listQuery.status" placeholder="请选择发布状态" clearable>
                <el-option v-for="item in statusOptions" :key="item.value" :label="item.label" :value="item.value" />
              </el-select>
            </el-form-item>
            <el-form-item label="">
              <el-select v-model="listQuery.taskStatus" placeholder="请选择计划状态" clearable>
                <el-option v-for="item in tasksOptions" :key="item.value" :label="item.label" :value="item.value" />
              </el-select>
            </el-form-item>
            <el-form-item>
              <el-button type="primary" @click="onSearch()">
                <i class="el-icon-search"></i>
                搜索
              </el-button>
              <el-button @click="resetList()">重置</el-button>
            </el-form-item>
          </el-form>
        </div>

        <!-- 表格 -->
        <el-table :data="list" border style="width: 100%" v-loading="tableLoading">
          <el-table-column type="index" label="序号" width="80" align="center" />
          <el-table-column prop="planCode" label="计划编号" width="160">
            <template slot-scope="scope">
              <el-link type="primary" @click="handlePreview(scope.row)">{{ scope.row.planCode }}</el-link>
            </template>
          </el-table-column>
          <el-table-column prop="planName" label="计划名称" min-width="150" />
          <el-table-column prop="centerName" label="值守中心名称" min-width="150" />
          <el-table-column prop="workstationInfo" label="工位信息" min-width="200">
            <template slot-scope="scope">
              <el-tag
                v-for="(item, index) in scope.row.stations"
                :key="index"
                size="small"
                type="info"
                style="margin-right: 8px"
              >
                {{ item.stationName }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="status" label="发布状态" width="100">
            <template slot-scope="scope">
              <el-tag :type="getStatusType(scope.row.status)" size="small">
                {{ getStatusText(scope.row.status) }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="taskStatus" label="计划状态" width="100">
            <template slot-scope="scope">
              <el-tag :type="getTaskStatusType(scope.row.taskStatus)" size="small">
                {{ getTaskStatusText(scope.row.taskStatus) }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="schemeNameDesc" label="班次方案" min-width="300">
            <template slot-scope="scope">
              <div v-if="scope.row.schemeNameDesc" class="scheme-tags-wrapper">
                <el-tag
                  type="primary"
                  size="small"
                  v-for="(item, index) in getSchemeList(scope.row.schemeNameDesc)"
                  :key="index"
                  class="scheme-tag"
                >
                  {{ item }}
                </el-tag>
                <el-tooltip
                  v-if="getSchemeTotalCount(scope.row.schemeNameDesc) > 3"
                  effect="dark"
                  :content="scope.row.schemeNameDesc"
                  placement="top"
                >
                  <el-tag type="info" size="small" class="scheme-tag-more">
                    +{{ getSchemeTotalCount(scope.row.schemeNameDesc) - 3 }}
                  </el-tag>
                </el-tooltip>
              </div>
              <span v-else class="text-placeholder">--</span>
            </template>
          </el-table-column>
          <el-table-column prop="performanceTypeNameDesc" label="绩效方案" min-width="300">
            <template slot-scope="scope">
              <div v-if="scope.row.performanceTypeNameDesc" class="scheme-tags-wrapper">
                <el-tag
                  type="success"
                  size="small"
                  v-for="(item, index) in getPerformanceList(scope.row.performanceTypeNameDesc)"
                  :key="index"
                  class="scheme-tag"
                >
                  {{ item }}
                </el-tag>
                <el-tooltip
                  v-if="getPerformanceTotalCount(scope.row.performanceTypeNameDesc) > 3"
                  effect="dark"
                  :content="scope.row.performanceTypeNameDesc"
                  placement="top"
                >
                  <el-tag type="info" size="small" class="scheme-tag-more">
                    +{{ getPerformanceTotalCount(scope.row.performanceTypeNameDesc) - 3 }}
                  </el-tag>
                </el-tooltip>
              </div>
              <span v-else class="text-placeholder">--</span>
            </template>
          </el-table-column>

          <el-table-column prop="memo" label="计划备注" min-width="150" show-overflow-tooltip />
          <el-table-column label="操作" width="100" fixed="right">
            <template slot-scope="scope">
              <MenuAction
                :scope="scope"
                :menu="getMenuList(scope.row)"
                @preview="handlePreview(scope.row)"
                @edit="handleEdit(scope.row)"
                @delete="handleDelete(scope.row)"
                @publish="handlePublish(scope.row)"
              />
            </template>
          </el-table-column>
        </el-table>

        <Pagination
          :total="total"
          :pageNo.sync="listQuery.pageNo"
          :pageSize.sync="listQuery.pageSize"
          @pageChange="onPageChange"
          padding="20px 20px 0 20px"
        />

        <el-dialog
          custom-class="contentSettingDialog"
          title="发布排班计划"
          :visible.sync="publishDialogVisible"
          width="420px"
          @close="resetPublishDialog"
        >
          <el-form ref="publishFormRef" :model="publishForm" :rules="publishFormRules" label-width="100px">
            <el-form-item label="计划名称：">
              <span>{{ publishForm.planName || '--' }}</span>
            </el-form-item>
            <el-form-item label="工单池类型：" prop="orderPoolType">
              <el-select
                style="width: 100%"
                v-model="publishForm.orderPoolType"
                placeholder="请选择工单池类型"
                clearable
              >
                <el-option
                  v-for="item in orderPoolTypeOptions"
                  :key="item.value"
                  :label="item.label"
                  :value="item.value"
                />
              </el-select>
            </el-form-item>
          </el-form>
          <span slot="footer" class="dialog-footer">
            <el-button @click="publishDialogVisible = false">取消</el-button>
            <el-button type="primary" @click="submitPublish">确定</el-button>
          </span>
        </el-dialog>
      </div>
    </div>
  </div>
</template>

<script>
import PageTitle from '@/components/pageTitle'
import { FormInput } from '@/components/form'
import MenuAction from '@/components/menuAction'
import Pagination from '@/components/pagination/index'
import { dutyPlanPage, dutyPlanPublish, schedulePlanDelete } from '@/apis/settlementCenter'

export default {
  name: 'schedulePlanList',
  components: {
    PageTitle,
    FormInput,
    MenuAction,
    Pagination
  },
  props: {},
  data() {
    return {
      listQuery: {
        pageNo: 1,
        pageSize: 10,
        planCode: '',
        dutyCenterId: '',
        status: ''
      },
      total: 0,
      tableLoading: false,
      list: [],
      dutyCenterList: [], // 值守中心列表
      publishDialogVisible: false,
      publishForm: {
        planId: '',
        planName: '',
        orderPoolType: ''
      },
      publishFormRules: {
        orderPoolType: [{ required: true, message: '请选择工单池类型', trigger: 'change' }]
      },
      orderPoolTypeOptions: [
        { label: '站内工单池', value: 'PROVIDER' },
        { label: '租户工单池', value: 'TENANT' },
        { label: '平台工单池', value: 'PLATFORM' }
      ],
      statusOptions: [
        { label: '待发布', value: 0 },
        { label: '已发布', value: 1 },
        { label: '已停用', value: 2 }
      ],
      menuList: [
        {
          label: '预览',
          elIcon: 'view',
          eventName: 'preview'
          // permission: 'preview'
        },
        {
          label: '编辑',
          elIcon: 'edit',
          eventName: 'edit'
          // permission: 'edit'
        },
        {
          label: '删除',
          elIcon: 'delete',
          eventName: 'delete'
          // permission: 'delete'
        },
        {
          label: '发布',
          elIcon: 'upload2',
          eventName: 'publish'
          // permission: 'publish'
        }
      ],
      tasksOptions: [
        { label: '未开始', value: 1 },
        { label: '进行中', value: 2 },
        { label: '已结束', value: 3 }
      ]
    }
  },
  computed: {},
  watch: {},
  created() {
    this.getDutyCenterList()
    this.getTableData()
  },
  activated() {
    this.getTableData()
  },
  methods: {
    // 获取值守中心列表
    async getDutyCenterList() {
      try {
        // TODO: 替换为实际的API接口
        // const data = await dutyCenterList()
        // this.dutyCenterList = data || []
        this.dutyCenterList = [
          { id: '1', name: '嘉兴监控中心' },
          { id: '2', name: '舟山联合监控中心' },
          { id: '3', name: '余杭监控中心' }
        ]
      } catch (error) {
        error.errMsg && this.$message.error(error.errMsg)
      }
    },
    // 获取表格数据
    async getTableData() {
      try {
        this.tableLoading = true
        const params = {
          ...this.listQuery
        }
        // 移除空值
        Object.keys(params).forEach((key) => {
          if (params[key] === undefined || params[key] === '') {
            delete params[key]
          }
        })
        const res = await dutyPlanPage(params)
        this.list = res.result || []
        this.total = res.total || 0
      } catch (error) {
        error.errMsg && this.$message.error(error.errMsg)
        this.list = []
        this.total = 0
      } finally {
        this.tableLoading = false
      }
    },
    // 获取班次方案列表（最多显示3个）
    getSchemeList(schemeNameDesc) {
      if (!schemeNameDesc) return []
      const list = schemeNameDesc.split(',').filter((item) => item.trim())
      return list.slice(0, 3) // 最多显示3个
    },
    // 获取班次方案总数
    getSchemeTotalCount(schemeNameDesc) {
      if (!schemeNameDesc) return 0
      return schemeNameDesc.split(',').filter((item) => item.trim()).length
    },
    // 获取绩效方案列表（最多显示3个）
    getPerformanceList(performanceTypeNameDesc) {
      if (!performanceTypeNameDesc) return []
      const list = performanceTypeNameDesc.split(',').filter((item) => item.trim())
      return list.slice(0, 3) // 最多显示3个
    },
    // 获取绩效方案总数
    getPerformanceTotalCount(performanceTypeNameDesc) {
      if (!performanceTypeNameDesc) return 0
      return performanceTypeNameDesc.split(',').filter((item) => item.trim()).length
    },
    // 格式化班次方案
    formatShiftPlan(planGroupItems) {
      if (!planGroupItems || planGroupItems.length === 0) return '--'
      const schemeNames = planGroupItems.map((item) => item.schemeName).filter(Boolean)
      return schemeNames.length > 0 ? schemeNames.join('、') : '--'
    },
    // 格式化绩效方案
    formatPerformancePlan(planGroupItems) {
      if (!planGroupItems || planGroupItems.length === 0) return '--'
      const performancePlans = planGroupItems.map((item) => item.performanceTypeName).filter(Boolean)
      return performancePlans.length > 0 ? performancePlans.join('、') : '--'
    },

    // 分页
    onPageChange() {
      this.getTableData()
    },
    // 查询
    onSearch() {
      this.listQuery.pageNo = 1
      this.getTableData()
    },
    // 重置
    resetList() {
      this.listQuery = {
        pageNo: 1,
        pageSize: 10,
        planCode: '',
        dutyCenterId: '',
        status: '',
        taskStatus: ''
      }
      this.onSearch()
    },
    // 获取菜单列表（根据状态动态显示）
    getMenuList(row) {
      const allMenu = [...this.menuList]
      // 如果状态为已发布(1)或已停用(2)，则不显示发布按钮
      if (row.status === 1 || row.status === 2) {
        return allMenu.filter((item) => item.eventName !== 'publish')
      }
      return allMenu
    },
    // 获取状态类型
    getStatusType(status) {
      const statusMap = {
        0: 'warning', // 待发布
        1: 'success', // 已发布
        2: 'info' // 已停用
      }
      return statusMap[status] || 'info'
    },
    // 获取状态文本
    getStatusText(status) {
      const statusMap = {
        0: '待发布',
        1: '已发布',
        2: '已停用'
      }
      return statusMap[status] || '--'
    },
    // 获取计划状态类型
    getTaskStatusType(taskStatus) {
      const taskStatusMap = {
        1: 'warning', // 未开始
        2: 'success', // 进行中
        3: 'info' // 已结束
      }
      return taskStatusMap[taskStatus] || 'info'
    },
    // 获取计划状态文本
    getTaskStatusText(taskStatus) {
      const taskStatusMap = {
        1: '未开始',
        2: '进行中',
        3: '已结束'
      }
      return taskStatusMap[taskStatus] || '未开始'
    },
    // 跳转到新增
    goToAddPlan() {
      this.$perHistory.push({ key: this.$pathKeys.SchedulePlanForm })
    },
    // 预览
    handlePreview(row) {
      this.$perHistory.push({
        key: this.$pathKeys.SchedulePlanPreview,
        query: { planId: row.planId }
      })
    },
    // 编辑
    handleEdit(row) {
      this.$perHistory.push({
        key: this.$pathKeys.SchedulePlanForm,
        query: { planId: row.planId }
      })
    },
    // 删除
    async handleDelete(row) {
      await this.$esConfirm({ content: `确定删除排班计划"${row.planName}"吗？` })
      try {
        // TODO: 替换为实际的API接口
        await schedulePlanDelete(row.planId)
        this.$message.success('删除成功')
        this.getTableData()
      } catch (error) {
        console.log(error)
        error.errMsg && this.$message.error(error.errMsg)
      }
    },
    // 发布
    async handlePublish(row) {
      this.publishDialogVisible = true
      this.publishForm = {
        planId: row.planId,
        planName: row.planName,
        orderPoolType: ''
      }
    },
    resetPublishDialog() {
      this.publishForm = {
        planId: '',
        planName: '',
        orderPoolType: ''
      }
      this.$nextTick(() => {
        this.$refs.publishFormRef && this.$refs.publishFormRef.clearValidate()
      })
    },
    submitPublish() {
      this.$refs.publishFormRef.validate(async (valid) => {
        if (!valid) return
        await this.$esConfirm({ content: `确定发布排班计划"${this.publishForm.planName}"吗？` })
        try {
          await dutyPlanPublish({
            planId: this.publishForm.planId,
            orderPoolType: this.publishForm.orderPoolType
          })
          this.$message.success('发布成功')
          this.publishDialogVisible = false
          this.getTableData()
        } catch (error) {
          error.errMsg && this.$message.error(error.errMsg)
        }
      })
    }
  }
}
</script>

<style scoped lang="scss">
.schedulePlanList {
  padding: 0;
  .page-content {
    position: relative;
    flex: 1;
    padding: 20px;
    box-sizing: border-box;
    height: calc(100vh - 58px);
    overflow-y: auto;
  }
  // 班次方案标签样式
  .scheme-tags-wrapper {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
    align-items: center;
    .scheme-tag {
      margin: 0;
      flex-shrink: 0;
    }
    .scheme-tag-more {
      margin: 0;
      cursor: pointer;
      flex-shrink: 0;
    }
  }
  .text-placeholder {
    color: #909399;
  }
}
</style>
