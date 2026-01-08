<!--  结算模板管理  -->
<template>
  <div class="main-page settlement-template-management">
    <div style="display: flex; height: 100%">
      <OrgCustomerTree style="margin-top: 0" @selectOrg="selectOrg" @selectCustomer="selectCustomer" />
      <div class="content">
        <div class="page_title flex-space-between">
          <h3>结算模板管理</h3>
          <el-button type="primary" size="small" @click="onAdd" v-hasPermission="'add'">添加结算模板</el-button>
        </div>

        <div class="filter-tool flex-space-between mb20">
          <div class="flex">
            <el-input
              placeholder="请输入模板名称关键字"
              suffix-icon="el-icon-search"
              v-model="params.name"
              size="small"
              class="mr8"
              clearable
              style="width: 200px"
            />
            <el-button type="primary" size="mini" class="mr8" @click="onSearch">查询</el-button>
            <el-button size="mini" @click="onReset" class="mr8">重置</el-button>
            <AdvancedFilter @click="clickShowMore" class="mr8 flex-center" />
          </div>

          <!--   params.customerId没有值说明选择站点  站点架构不支持 辖内查询      -->
          <div class="fec" style="padding-bottom: 10px" v-if="params.customerId">
            <span style="padding-right: 10px">包含下级</span>
            <el-switch style="padding-right: 10px" v-model="params.includeChildAll" @change="onSearch" />
          </div>
          <FilterDrawer :visible.sync="isShowDrawer" @confirm="onSearch" @reset="onReset">
            <el-form class="filter-line-form" size="small">
              <div class="flex-center">
                <div class="text">模板名称：</div>
                <FormInput v-model="params.name" placeholder="请输入模板名称关键字" />
              </div>

              <div class="flex-center">
                <div class="text">模板编号：</div>
                <FormInput v-model="params.number" placeholder="请输入模板编号" />
              </div>

              <div class="flex-center">
                <div class="text">状态：</div>
                <FormSelect placeholder="请选择状态" v-model="params.state" :options="statusList" />
              </div>
              <div class="flex-center">
                <div class="text">默认设置：</div>
                <FormSelect placeholder="请选择默认设置" v-model="params.defaulted" :options="defaultList" />
              </div>
              <div class="flex-center">
                <div class="text">创建人员：</div>
                <FormInput v-model="params.createdBy" placeholder="请输入创建人员" />
              </div>
            </el-form>
          </FilterDrawer>
        </div>

        <ElfTable
          :column-rules="tableRules"
          :loading="isLoading"
          bold-head
          :data="tableData"
          align="left"
          settingHeader
        >
          <template slot="name" slot-scope="{ row }">
            <div v-if="row.name" class="name" @click="onInfo(row)">{{ row.name }}</div>
            <div v-else>--</div>
          </template>
          <template slot="defaulted" slot-scope="{ row }">
            <el-checkbox v-model="row.defaulted" @change="onChangeDefaulted(row)">默认</el-checkbox>
          </template>
          <template slot="state" slot-scope="{ row }">{{ getStatus(row.state) }}</template>
          <template slot="orgName" slot-scope="{ row }">
            <el-popover placement="top-start" title="" width="400" trigger="hover" :content="row.orgName">
              <el-tag type="success" style="margin: 2px" v-for="(item, index) in row.orgName.split(',')" :key="index">{{
                item
              }}</el-tag>
              <span slot="reference" style="cursor: pointer">
                {{
                  row.orgName
                    ? row.orgName.split(',').slice(0, 3).join('，') + (row.orgName.split(',').length > 3 ? '…' : '')
                    : '--'
                }}
              </span>
            </el-popover>
          </template>
          <template slot="operation" slot-scope="scope">
            <MenuAction
              :scope="scope"
              :menu="menuList"
              @info="onInfo(scope.row)"
              @edit="onEdit(scope.row)"
              @delete="onDelete(scope.row)"
            />
          </template>
        </ElfTable>
        <Pagination
          :total="total"
          :pageNo.sync="params.pageNo"
          :pageSize.sync="params.pageSize"
          @pageChange="onPageChange"
          padding="20px 20px 0 20px"
        />
      </div>
    </div>
    <settlement-template-management-dialog
      :visible.sync="isShowDialog"
      :title="dialogTitle"
      :providerList="providerList"
      :disabled="disabled"
      :id="currentRowId"
      width="550px"
      @confirm="getTableData"
      @cancel="onCancel"
    />
  </div>
</template>

<script>
import OrgCustomerTree from '@/components/orgTree/orgCustomerTree'
import AdvancedFilter from '@/components/AdvancedFilter/AdvancedFilter.vue'
import FilterDrawer from '@/components/FilterDrawer/FilterDrawer.vue'
import { FormInput, FormSelect } from '@/components/form'
import ApiInspection from '@/apis/inspection'
import Pagination from '@/components/pagination/index'
import ElfTable from '@/components/elfTable'
import MenuAction from '@/components/menuAction'
import { SettlementTemplateManagementTableRules } from './formdes'
import SettlementTemplateManagementDialog from './components/SettlementTemplateManagementDialog.vue'
import { deleteSettlementTemplate, getSettlementTemplateListByPage } from '../../apis/settlementCenter'
import { updateSettlementTemplate } from '@/apis/settlementCenter'
import ApiUser from '@/apis/user'

export default {
  name: 'SettlementTemplateManagement',
  data() {
    return {
      params: {
        name: '', // 模板名称
        pageNo: 1, // 页码
        pageSize: 10, // 页数
        providerId: '', // 站点id
        customerId: '', // 网点id/机构id
        number: '', // 模板编号
        state: '', // 状态
        defaulted: '', // 默认设置
        // customerTenantId: '' // 客户商
        createdBy: '',
        includeChildAll: true
      },
      statusList: [
        { label: '正常', key: '1' },
        { label: '停用', key: '0' }
      ], // 状态下拉列表
      defaultList: [
        { label: '是', key: '1' },
        { label: '否', key: '0' }
      ], // 状态下拉列表
      isShowDrawer: false, // 是否显示drawer弹框
      providerList: [], // 客户商下拉列表
      isLoading: false, // 表格加载loading
      tableRules: SettlementTemplateManagementTableRules,
      tableData: [], // 表格数据
      total: 0, // 总数
      menuList: [
        { label: '详情', elIcon: 'info', eventName: 'info' },
        // { label: '编辑', elIcon: 'edit', eventName: 'edit', permission: 'edit' },
        { label: '删除', elIcon: 'delete', eventName: 'delete', permission: 'delete' }
      ],
      isShowDialog: false, // 是否显示弹框
      dialogTitle: '', // 弹框的标题
      disabled: '', // 是否禁用
      currentRowId: '' // 当前编辑id
    }
  },
  mounted() {
    this.getCustomerServiceProviderList()
  },
  components: {
    SettlementTemplateManagementDialog,
    FilterDrawer,
    OrgCustomerTree,
    AdvancedFilter,
    FormInput,
    FormSelect,
    Pagination,
    ElfTable,
    MenuAction
  },
  activated() {
    this.getTableData()
  },
  methods: {
    /**
     * 获取客户商列表
     * @returns {Promise<void>}
     */
    async getCustomerServiceProviderList() {
      try {
        const { result } = await ApiInspection.getCustomerServiceProviderList({})
        this.providerList = result
      } catch (error) {
        this.$message.error(error.errMsg)
      }
    },
    /**
     * 选择站点
     * @param e
     * @returns {Promise<void>}
     */
    async selectOrg(e) {
      this.params.providerId = e.id
      this.params.customerId = ''
      // 站点架构不支持 辖内查询
      this.copyIncludeChildAll = this.params.includeChildAll
      this.params.includeChildAll = undefined
      this.params.queryFrameworkType = '1'
      this.onSearch()
    },
    /**
     * 选择网点
     * @param e
     */
    async selectCustomer(e) {
      const userInfo = await ApiUser.userInfo()
      this.params.customerId = e.id
      this.params.providerId = userInfo.orgId
      this.params.queryFrameworkType = '2'
      this.params.includeChildAll = this.copyIncludeChildAll
      this.onSearch()
    },
    /**
     * 新增
     */
    onAdd() {
      this.isShowDialog = true
      this.dialogTitle = '新建结算模板'
      this.disabled = false
      this.currentRowId = ''
    },
    /**
     * 点击查询
     */
    onSearch() {
      this.params.pageNo = 1
      this.getTableData()
    },
    /**
     * { pageNo, pageSize }
     */
    onPageChange() {
      this.getTableData()
    },
    /**
     * 重置高级筛选和外面的筛选条件
     */
    onReset() {
      this.params.number = '' // 模板编号
      this.params.state = '' // 状态
      this.params.defaulted = '' // 默认设置
      this.params.createdBy = '' // 创建人
      this.params.name = '' // 模板名称
      this.onSearch()
    },
    /**
     * 获取表格数据
     */
    async getTableData() {
      this.isLoading = true
      try {
        const res = await getSettlementTemplateListByPage(this.params)
        this.isLoading = false
        this.tableData = res.result || []
        // 处理这个 默认 defaulted 变为boolean
        this.tableData.forEach((item) => {
          item.defaulted = !!item.defaulted
        })
        this.total = res.total || 0
      } catch (e) {
        this.isLoading = false
        this.tableData = []
      }
    },
    /**
     * 点击高级筛选
     */
    clickShowMore() {
      this.isShowDrawer = !this.isShowDrawer
    },
    /**
     * 弹框取消清空id
     */
    onCancel() {
      this.currentRowId = ''
    },
    /**
     * 点击编辑
     */
    onEdit(row) {
      this.isShowDialog = true
      this.dialogTitle = '编辑结算模板基本信息'
      this.disabled = false
      this.currentRowId = row.id
    },
    /**
     * 点击删除
     */
    async onDelete(row) {
      await this.$esConfirm({ content: `确定删除结算模板？` })
      try {
        await deleteSettlementTemplate(row.id)
        this.$message({ type: 'success', message: '删除成功!' })
        this.onSearch()
      } catch (err) {
        err.errMsg && this.$message.error(err.errMsg)
        this.loading = false
      }
    },
    /**
     * 点击查看详情
     */
    onInfo(row) {
      this.$perHistory.push({
        key: this.$pathKeys.SettlementTemplateManagementDetail,
        query: {
          id: row.id
        }
      })
    },
    /**
     * 获取状态
     */
    getStatus(status) {
      const map = {
        0: '停用',
        1: '正常'
      }
      return map[status] || '--'
    },
    /**
     * 点击设置默认
     */
    async onChangeDefaulted(row) {
      const res = await updateSettlementTemplate({ ...row, id: row.id, defaulted: row.defaulted ? 1 : 0 })
      this.$message.success(res.msg || '修改成功！')
      await this.getTableData()
    }
  }
}
</script>

<style scoped lang="scss">
::v-deep .el-tabs__header {
  margin-top: 0 !important;
}
.settlement-template-management {
  padding: 0;
  .content {
    flex: 1;
    padding: 20px;
    height: calc(100vh - 58px);
    overflow-y: auto;
    box-sizing: border-box;

    .page_title {
      height: 40px;
      margin-bottom: 10px;
    }

    .name {
      color: #2195fc;
      cursor: pointer;
    }
    .filter-tool {
      align-items: center;

      .text {
        transform: translateY(-5px);
        min-width: 100px;
        text-align: right;
        color: #606266;
        font-size: 14px;
        font-family: PingFangSC-Regular;
      }
    }
  }
  /deep/ .pagination-container {
    padding: 16px 16px 0 16px;
  }
}
</style>
