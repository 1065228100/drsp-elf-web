<!-- 排班方案列表 -->
<template>
  <div class="main-page contentSetting shiftPlanList">
    <div style="display: flex">
      <div class="page-content">
        <PageTitle :title="`排班方案（${total}个）`">
          <el-button type="primary" @click="goToAddPlan">
            <i class="el-icon-plus"></i>
            创建排班方案
          </el-button>
        </PageTitle>
        <!-- 分割线 -->
        <el-divider></el-divider>
        <!-- 搜索筛选区域 -->
        <div class="flex-space-between" style="white-space: nowrap">
          <el-form :model="listQuery" ref="queryRef" :inline="true" size="small">
            <el-form-item label="">
              <el-select v-model="listQuery.dutyCenterId" placeholder="请选择值守中心" clearable filterable>
                <el-option v-for="item in dutyCenterList" :key="item.id" :label="item.name" :value="item.id" />
              </el-select>
            </el-form-item>
            <el-form-item label="">
              <el-input
                v-model="listQuery.planName"
                placeholder="请输入方案名称"
                clearable
                filterable
                prefix-icon="el-icon-search"
              />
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
          <el-table-column prop="schemeName" label="班次方案名称" min-width="150" />
          <el-table-column prop="centerName" label="所属值守中心" min-width="150">
            <template slot-scope="scope">
              <span>{{ scope.row.centerName || '--' }}</span>
            </template>
          </el-table-column>
          <el-table-column prop="batchNum" label="班次数量" width="100" align="center">
            <template slot-scope="scope">
              <span>{{ scope.row.batchNum || 0 }}</span>
            </template>
          </el-table-column>
          <el-table-column prop="batchDesc" label="班次信息" min-width="300">
            <template slot-scope="scope">
              <span>{{ scope.row.batchDesc || formatShiftInfo(scope.row.batches) || '--' }}</span>
            </template>
          </el-table-column>
          <el-table-column prop="modifyTime" label="更新时间" width="180">
            <template slot-scope="scope">
              <span>{{ formatDateTime(scope.row.modifyTime) }}</span>
            </template>
          </el-table-column>
          <el-table-column label="操作" width="100" fixed="right">
            <template slot-scope="scope">
              <MenuAction
                :scope="scope"
                :menu="menuList"
                @edit="handleEdit(scope.row)"
                @delete="handleDelete(scope.row)"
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
      </div>
    </div>

    <!-- 创建/编辑排班方案弹窗 -->
    <ShiftPlanDialog
      :visible.sync="dialogVisible"
      :dialogData="dialogData"
      :dutyCenterList="dutyCenterList"
      @success="handleDialogSuccess"
    />
  </div>
</template>

<script>
import PageTitle from '@/components/pageTitle'
import Pagination from '@/components/pagination/index'
import MenuAction from '@/components/menuAction'
import { dutySchemePage, dutySchemeDelete, getDutyCenterList } from '@/apis/settlementCenter'
import ShiftPlanDialog from './ShiftPlanDialog.vue'
import { formatterDateTime } from '@/utils/util'

export default {
  name: 'shiftPlanList',
  components: {
    PageTitle,
    Pagination,
    MenuAction,
    ShiftPlanDialog
  },
  props: {},
  data() {
    return {
      listQuery: {
        pageNo: 1,
        pageSize: 10,
        planName: '',
        dutyCenterId: ''
      },
      total: 0,
      tableLoading: false,
      list: [],
      dutyCenterList: [], // 值守中心列表
      dialogVisible: false, // 弹窗显示状态
      dialogData: {}, // 弹窗数据（编辑时使用）
      menuList: [
        {
          label: '编辑',
          elIcon: 'edit',
          eventName: 'edit'
        },
        {
          label: '删除',
          elIcon: 'delete',
          eventName: 'delete'
        }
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
        const result = await getDutyCenterList({})
        // 处理返回数据，确保格式为 { id, name }
        this.dutyCenterList = (result || []).map((item) => ({
          id: item.centerId || item.id,
          name: item.centerName || item.name
        }))
      } catch (error) {
        error.errMsg && this.$message.error(error.errMsg)
        this.dutyCenterList = []
      }
    },
    // 获取表格数据
    async getTableData() {
      try {
        this.tableLoading = true
        const params = {
          pageNo: this.listQuery.pageNo,
          pageSize: this.listQuery.pageSize,
          schemeName: this.listQuery.planName || undefined,
          centerId: this.listQuery.dutyCenterId || undefined
        }
        // 移除空值
        Object.keys(params).forEach((key) => {
          if (params[key] === undefined || params[key] === '') {
            delete params[key]
          }
        })
        const { result, total } = await dutySchemePage(params)
        this.list = result || []
        this.total = total || 0
      } catch (error) {
        error.errMsg && this.$message.error(error.errMsg)
      } finally {
        this.tableLoading = false
      }
    },
    // 格式化班次信息
    formatShiftInfo(batches) {
      if (!batches || batches.length === 0) return ''
      return batches
        .map((batch) => {
          // crossDay: 0-当日; 1-次日
          if (batch.crossDay === 1) {
            return `${batch.batchName}[${batch.startTime}-${batch.endTime}次日]`
          }
          return `${batch.batchName}[${batch.startTime}-${batch.endTime}]`
        })
        .join('、')
    },
    // 格式化时间
    formatDateTime(timestamp) {
      if (!timestamp) return '--'
      return formatterDateTime(null, null, timestamp)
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
        planName: '',
        dutyCenterId: ''
      }
      this.onSearch()
    },
    // 新增
    goToAddPlan() {
      this.dialogData = {}
      this.dialogVisible = true
    },
    // 编辑
    handleEdit(row) {
      // 传递完整的列表数据
      this.dialogData = {
        ...row
      }
      this.dialogVisible = true
    },
    // 弹窗成功回调
    handleDialogSuccess() {
      this.getTableData()
    },
    // 删除
    async handleDelete(row) {
      await this.$esConfirm({ content: `确定删除排班方案"${row.schemeName}"吗？` })
      try {
        await dutySchemeDelete(row.schemeId)
        this.$message.success('删除成功')
        this.getTableData()
      } catch (error) {
        error.errMsg && this.$message.error(error.errMsg)
      }
    }
  }
}
</script>

<style scoped lang="scss">
.shiftPlanList {
  padding: 0;
  .page-content {
    position: relative;
    flex: 1;
    padding: 20px;
    box-sizing: border-box;
    height: calc(100vh - 58px);
    overflow-y: auto;
  }
}
</style>
