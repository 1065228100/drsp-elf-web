<!-- 我的众包管理 -->
<template>
  <div class="main-page contentSetting myApplications">
    <div style="display: flex">
      <!-- <OrgTree @selectOrg="selectOrg" placeholder="站点名称"></OrgTree> -->
      <div class="page-content">
        <PageTitle :title="`项目列表（${total}）`">
          <el-button type="primary" @click="handleImport" v-hasPermission="'import'">导入</el-button>
          <el-button type="primary" @click="handleExport" v-hasPermission="'export'">导出</el-button>
          <el-button type="primary" @click="projectCodeRegister" v-hasPermission="'add'">新增项目</el-button>
        </PageTitle>

        <!-- 高级筛选新样式 -->
        <div class="flex-space-between" style="white-space: nowrap">
          <el-form :model="listQuery" ref="queryRef" :inline="true" size="small">
            <FormInput v-model="listQuery.projectCode" placeholder="请输入项目编号" />
            <FormInput v-model="listQuery.projectName" placeholder="请输入项目名称" />
            <el-form-item>
              <el-button type="primary" @click="onSearch()">查询</el-button>
              <el-button @click="resetList()">重置</el-button>
            </el-form-item>
            <el-form-item>
              <AdvancedFilter @click="toggleShowMore" />
            </el-form-item>
          </el-form>
          <div class="fec" style="padding-bottom: 10px">
            <span style="padding-right: 10px">包含过期</span>

            <el-switch
              :disabled="tableLoading"
              style="padding-right: 10px"
              v-model="listQuery.status"
              :active-value="null"
              :inactive-value="1"
              @change="onSearch"
            />
          </div>
        </div>
        <!-- 表格 -->
        <el-table :data="list" border style="width: 100%" v-loading="tableLoading">
          <el-table-column prop="projectCode" label="项目编号" width="160" :formatter="formatter" />
          <el-table-column prop="projectName" label="项目名称" min-width="200" />
          <el-table-column prop="contractName" label="关联合同" min-width="150">
            <template slot-scope="scope">
              <el-button type="text" @click="contractRegister(scope.row)">{{ scope.row.contractName }}</el-button>
            </template>
          </el-table-column>
          <el-table-column prop="customerTenantName" label="合作客户商" min-width="150"></el-table-column>
          <el-table-column prop="applyOrgName" label="机构范围" min-width="120"></el-table-column>
          <el-table-column prop="departmentName" label="所属部门" min-width="120"></el-table-column>
          <el-table-column prop="providerNames" label="交付服务站" min-width="150"></el-table-column>
          <el-table-column prop="businessTypeName" label="业务分类" min-width="120"></el-table-column>

          <!-- 状态 -->
          <el-table-column label="状态" width="80">
            <template slot-scope="scope">
              <span>{{ scope.row.status === 1 ? '有效' : '过期' }}</span>
            </template>
          </el-table-column>

          <!-- 阶段 -->
          <el-table-column prop="projectStageName" label="阶段" min-width="100"></el-table-column>

          <!-- 客户联系人+电话 -->
          <el-table-column label="客户联系人+电话" min-width="160">
            <template slot-scope="scope"> {{ scope.row.customerPerson }}： {{ scope.row.customerPhone }} </template>
          </el-table-column>

          <!-- 业务负责人+电话 -->
          <el-table-column label="业务负责人+电话" min-width="160">
            <template slot-scope="scope"> {{ scope.row.businessPerson }}： {{ scope.row.businessPhone }} </template>
          </el-table-column>

          <!-- 项目周期 -->
          <el-table-column label="项目周期" min-width="250" prop="circleTimeStr"> </el-table-column>

          <!-- 操作 -->
          <el-table-column label="操作" width="100" fixed="right">
            <template slot-scope="scope">
              <MenuAction
                :scope="scope"
                :menu="menuList"
                @info="projectCodeRegister(scope.row)"
                @delete="onDelete(scope.row)"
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
    <FilterDrawer :visible.sync="isShowMoreSearch" size="600px" @confirm="onSearch" @reset="resetList">
      <el-form style="padding-top: 10px; width: 80%" label-width="140px">
        <el-form-item label="项目编号：">
          <el-input clearable v-model="listQuery.projectCode" placeholder="请输入项目编号"></el-input>
        </el-form-item>
        <el-form-item label="项目名称：">
          <el-input clearable v-model="listQuery.projectName" placeholder="请输入项目名称"></el-input>
        </el-form-item>
        <el-form-item label="项目类型：">
          <el-select clearable v-model="listQuery.projectTypeId" placeholder="请选择" class="full-width">
            <el-option :label="item.enumName" :value="item.id" v-for="item in projectTypeList" :key="item.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="项目阶段：">
          <el-select clearable v-model="listQuery.projectStageId" placeholder="请选择" class="full-width">
            <el-option :label="item.enumName" :value="item.id" v-for="item in projectStageList" :key="item.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="所属业务分类：">
          <el-select clearable v-model="listQuery.businessTypeId" placeholder="请选择" class="full-width">
            <el-option :label="item.enumName" :value="item.id" v-for="item in businessTypeList" :key="item.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="关联合同：">
          <el-select clearable v-model="listQuery.contractId" placeholder="请选择关联合同" class="full-width">
            <el-option
              :label="item.contractName"
              :value="item.contractId"
              v-for="item in contractList"
              :key="item.contractId"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="合作客户商：">
          <el-select clearable filterable v-model="listQuery.customerTenantId" placeholder="请选择" class="full-width">
            <el-option
              v-for="(item, index) in customerTenantList"
              :key="index"
              :label="item.name"
              :value="item.customerTenantId"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="所属部门：">
          <el-cascader
            clearable
            placeholder="请选择所属部门"
            style="width: 100%"
            v-model="listQuery.departmentId"
            :options="departmentTree"
            :props="{
              emitPath: false,
              value: 'id',
              label: 'name',
              children: 'children',
              checkStrictly: true
            }"
          ></el-cascader>
        </el-form-item>

        <!-- <el-form-item label="交付服务站：">
          <el-cascader
            filterable
            ref="radioCascader"
            style="width: 100%"
            :show-all-levels="false"
            placeholder="请选择交付服务站"
            :options="providerTree"
            :props="{
              checkStrictly: true,
              value: 'id',
              label: 'name',
              multiple: true,
              emitPath: false
            }"
            :collapse-tags="true"
            v-model="listQuery.providerIds"
          />
        </el-form-item> -->
        <el-form-item label="状态：">
          <el-select class="full-width" v-model="listQuery.status" placeholder="请选择" clearable>
            <el-option label="过期" :value="0"></el-option>
            <el-option label="有效" :value="1"></el-option>
          </el-select>
        </el-form-item>
      </el-form>
    </FilterDrawer>

    <upload-dialog
      downloadUrl="https://imyxg.oss-cn-hangzhou.aliyuncs.com/drsp/import/project_import_template.xlsx"
      :visible.sync="uploadVisible"
      title="导入项目编号列表"
      uploadUrl="/drsp_elf/project_contract/project/import"
      @success="onSearch"
    />
  </div>
</template>

<script>
import { contractList, departmentTree, projectPage, projectDelete } from '@/apis/settlementCenter'
import UploadDialog from '@/views/InvoiceInfoManage/CustomerInvoiceData/components/UploadDialog.vue'
import PageTitle from '@/components/pageTitle'
import AdvancedFilter from '@/components/AdvancedFilter/AdvancedFilter.vue'
import FilterDrawer from '@/components/FilterDrawer/FilterDrawer.vue'
import { FormSelect, FormInput } from '@/components/form'
// import ElfTable from '@/components/elfTable'
import MenuAction from '@/components/menuAction'
import Pagination from '@/components/pagination/index'
// import { getCrowdSourcingManageList, getCrowdSourcingPayList } from '@/apis/outManage'
import ApiInspection from '@/apis/inspection'
import ApiServiceProvider from '@/apis/serviceProvider'
import ApiProvider from '@/apis/provider'
import downLoadFile from '@/utils/downLoadFile'
import { formatter } from '@/utils/util'

export default {
  name: 'projectCodeList',
  components: {
    PageTitle,
    AdvancedFilter,
    FilterDrawer,
    FormSelect,
    FormInput,
    // ElfTable,
    MenuAction,
    Pagination,
    UploadDialog
  },
  props: {
    detailKey: {
      type: String,
      default: 'OutsourcingTaskDetails'
    },
    isCrowdSourcing: {
      type: Boolean,
      default: false
    }
  },
  data() {
    return {
      formatter,
      listQuery: {
        pageNo: 1,
        pageSize: 10,
        status: null
      },
      total: 0,
      isShowMoreSearch: false,
      tableLoading: false,
      // tableRules,
      menuList: [
        {
          label: '详情',
          elIcon: 'info',
          eventName: 'info',
          permission: 'info'
        },
        {
          label: '删除',
          elIcon: 'delete',
          eventName: 'delete',
          permission: 'delete'
        }
      ],
      uploadVisible: false, // 导入弹窗显示状态
      list: [],
      businessTypeList: [], // 业务类型
      projectTypeList: [], // 项目类型
      projectStageList: [], // 项目阶段
      contractList: [], // 合同列表
      customerTenantList: [], // 客户列表,
      providerTree: [], // 服务商树
      departmentTree: [],
      providerTree: [] // 服务商树
    }
  },
  computed: {},
  watch: {},
  created() {
    this.getDepartmentTree()
    this.getDictionaryValueList()
    this.getContractList()
    this.getCustomerServiceProviderList()
    this.getProviderTree()
  },
  activated() {
    this.getTableData()
  },
  methods: {
    // 导出
    handleExport() {
      const url = `/api/drsp_elf/project_contract/project/export`
      const str = `项目列表.xlsx`
      downLoadFile(url, str, 'POST', {
        ...this.listQuery
      })
    },
    // 导入
    handleImport() {
      this.uploadVisible = true
    },
    // 跳转到关联合同
    contractRegister(row) {
      this.$router.push({
        path: '/contractManage/contractRegister',
        query: { contractId: row.contractId || '' }
      })
    },
    // 获取服务站结构树
    async getProviderTree() {
      try {
        const res = await ApiProvider.providerTree()
        this.providerTree = res.result || []
      } catch (error) {
        error.errMsg && this.$message.error(error.errMsg)
      }
    },
    // 获取部门树
    async getDepartmentTree() {
      try {
        const data = await departmentTree()
        this.departmentTree = data || []
      } catch (error) {
        error.errMsg && this.$message.error(error.errMsg)
      }
    },
    // 客户商
    async getCustomerServiceProviderList() {
      try {
        const { result } = await ApiInspection.getCustomerServiceProviderList({})
        this.customerTenantList = result || []
      } catch (error) {
        this.$message.error(error.errMsg)
      }
    },
    // 获取合同列表
    async getContractList() {
      try {
        const data = await contractList()
        this.contractList = data || []
      } catch (error) {
        error.errMsg && this.$message.error(error.errMsg)
      }
    },
    // 获取字典list
    async getDictionaryValueList() {
      try {
        const [businessTypeList, projectTypeList, projectStageList] = await Promise.all([
          ApiServiceProvider.getDictionaryValueList({ dictionaryCode: 'business_type' }),
          ApiServiceProvider.getDictionaryValueList({ dictionaryCode: 'project_type' }),
          ApiServiceProvider.getDictionaryValueList({ dictionaryCode: 'project_stage' })
        ])
        this.businessTypeList = businessTypeList || []
        this.projectTypeList = projectTypeList || []
        this.projectStageList = projectStageList || []
      } catch (error) {}
    },
    // 项目详情跳转
    projectCodeRegister(row) {
      this.$router.push({
        path: '/projectCodeManage/projectCodeRegister',
        query: { projectId: row.projectId || '' }
      })
    },
    async getTableData() {
      try {
        this.tableLoading = true
        const res = await projectPage({ ...this.listQuery })
        this.list = res.result
        this.total = res.total
      } catch (error) {
        error.errMsg && this.$message.error(error.errMsg)
      } finally {
        this.tableLoading = false
      }
    },
    // 分页
    onPageChange() {
      this.getTableData()
    },
    // 删除
    async onDelete(row) {
      await this.$esConfirm({ content: `确定删除当前项目？` })
      try {
        await projectDelete({
          projectId: row.projectId
        })
        this.$message.success('删除成功')
        this.getTableData()
      } catch (error) {
        error.errMsg && this.$message.error(error.errMsg)
      }
    },

    // 导出
    exportData() {
      this.$refs.exportDialog.initColumns({
        url: '/api/drsp_elf/crowdSourcing/order/export',
        name: '项目编号列表.xlsx',
        params: { ...this.listQuery }
      })
    },
    // 重置
    resetList() {
      this.listQuery = {
        pageNo: 1,
        pageSize: 10,
        status: null
      }
      this.onSearch()
    },
    // 查询
    onSearch() {
      this.listQuery.pageNo = 1
      this.getTableData()
    },

    //切换显示隐藏
    toggleShowMore() {
      this.isShowMoreSearch = !this.isShowMoreSearch
    }
  }
}
</script>

<style scoped lang="scss">
.myApplications {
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
/* 输入框、下拉、日期统一高度和样式 */
.full-width {
  width: 100%;
}
</style>
