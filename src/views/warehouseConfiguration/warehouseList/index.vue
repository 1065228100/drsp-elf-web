<!-- 备件管家--仓库列表 -->
<template>
  <div class="app-container main-page order-page contentSetting warehouseList">
    <div style="display: flex">
      <org-tree class="treeBox" ref="customerTree" @selectCustomer="selectCustomer" placeholder="请输入名称查询" />
      <div class="right">
        <!-- 标题 -->
        <PageTitle :title="`仓库列表（${total}）`">
          <el-button type="primary" size="mini" @click="handleAdd" v-hasPermission="'add'">新建仓库</el-button>
          <el-button type="primary" size="mini" @click="handleExport" v-hasPermission="'export'">导出</el-button>
        </PageTitle>
        <!-- 标题 -->
        <!-- 分割线 -->
        <el-divider></el-divider>
        <div class="flex-space-between">
          <!-- 查询条件 -->
          <el-form :model="listQuery" ref="queryRef" :inline="true" size="small" @submit.native.prevent>
            <FormInput
              @keyup.enter.native="onSearch"
              v-model="listQuery.warehouseName"
              placeholder="请输入仓库名称"
            ></FormInput>
            <el-form-item>
              <el-button type="primary" @click="onSearch()">查询</el-button>
              <el-button @click="resetList">重置</el-button>
            </el-form-item>
            <el-form-item>
              <AdvancedFilter @click="toggleShowMore" />
            </el-form-item>
          </el-form>
          <div>
            <span style="padding-right: 10px">包含下级</span>
            <el-switch v-model="listQuery.includeChildAll" @change="queryList" />
          </div>
          <!-- 查询条件 -->
        </div>
        <!-- 表格 -->
        <elf-table
          settingHeader
          :column-rules="tableRules"
          :loading="tableLoading"
          bold-head
          :data="tableList"
          align="left"
        >
          <template slot="warehouseCode" slot-scope="scope">
            <el-button type="text" @click="handleWarehouseDetail(scope.row)"> {{ scope.row.warehouseCode }}</el-button>
          </template>
          <template slot="operations" slot-scope="scope">
            <MenuAction
              :scope="scope"
              :menu="menuList"
              @details="handleDetails(scope.row)"
              @edit="handleEdit(scope.row)"
              @delete="handleDelete(scope.row)"
            ></MenuAction>
          </template>
        </elf-table>
        <pagination
          :total="total"
          :pageNo.sync="listQuery.pageNo"
          :pageSize.sync="listQuery.pageSize"
          @pageChange="queryList"
          padding="20px 20px 0 20px"
        />
        <!-- 表格 -->
      </div>
    </div>
    <!-- 高级筛选 -->
    <FilterDrawer :visible.sync="isShowMoreSearch" @confirm="onSearch" @reset="resetList">
      <el-form style="width: 80%" size="mini" :model="listQuery">
        <el-form-item label="仓库名称：" :label-width="formLabelWidth" prop="warehouseName">
          <el-input clearable v-model="listQuery.warehouseName" placeholder="请输入仓库名称"></el-input>
        </el-form-item>

        <el-form-item label="服务场景配置：" :label-width="formLabelWidth">
          <el-select clearable v-model="listQuery.sceneId" placeholder="请选择服务场景">
            <el-option v-for="item in serviceSceneList" :key="item.value" :label="item.label" :value="item.value">
            </el-option>
          </el-select>
        </el-form-item>

        <el-form-item label="可见服务商：" :label-width="formLabelWidth">
          <el-select
            class="full-width"
            clearable
            :disabled="isdisable"
            value-key="key"
            v-model="listQuery.visibleTenantId"
            placeholder="请选择可见服务商"
          >
            <el-option
              v-for="item in serviceProviderList"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            ></el-option>
          </el-select>
        </el-form-item>
      </el-form>
    </FilterDrawer>
    <!-- 高级筛选 -->
    <!-- 新增仓库弹窗 -->
    <warehouse-dialog
      :orgId="listQuery.orgId"
      :chooseOrg="chooseOrg"
      :visible.sync="visible"
      :isdisable.sync="isdisable"
      :productData="productData"
      @confirm="queryList"
    />
    <ExportDialog ref="exportDialog" />
  </div>
</template>

<script>
import ExportDialog from '@/views/order/components/exportDialog.vue'

import ApiSystem from '@/apis/system'
import ApiBaseInfo from '@/apis/baseInfo'

import { tableRules } from './components/formdes'

import OrgTree from '@/views/dataCockpit/components/OrgTree.vue'
import PageTitle from '@/components/pageTitle'
import AdvancedFilter from '@/components/AdvancedFilter/AdvancedFilter.vue'
import FilterDrawer from '@/components/FilterDrawer/FilterDrawer.vue'
import { FormSelect, FormInput } from '@/components/form'
import MenuAction from '@/components/menuAction'
import ElfTable from '@/components/elfTable'
import Pagination from '@/components/pagination/contentSettingStyle'
import WarehouseDialog from './components/WarehouseDialog.vue'
import ApiFilingApply from '@/apis/filingApply'

export default {
  name: 'warehouseList',
  components: {
    OrgTree,
    PageTitle,
    AdvancedFilter,
    FilterDrawer,
    FormSelect,
    FormInput,
    MenuAction,
    ElfTable,
    Pagination,
    WarehouseDialog,
    ExportDialog
  },
  props: {},
  data() {
    return {
      tableRules,
      total: 0,
      listQuery: {
        pageNo: 1,
        pageSize: 10,
        includeChildAll: true
      },
      isShowMoreSearch: false,
      tableLoading: false,
      menuList: [
        { label: '查看', elIcon: 'info', eventName: 'details' },
        { label: '编辑', elIcon: 'edit', eventName: 'edit', permission: 'edit' },
        { label: '删除', elIcon: 'delete', eventName: 'delete', permission: 'delete' }
      ],
      tableList: [],
      visible: false,
      isdisable: false,
      formLabelWidth: '140px',
      serviceSceneList: [],
      chooseOrg: {},
      productData: {},
      serviceProviderList: []
    }
  },
  computed: {
    // 是否是备件服务
    isSpareParts() {
      const moduleId = localStorage.getItem('moduleId') || ''
      return moduleId == '8581085595497508864'
    }
  },
  created() {},
  watch: {
    'listQuery.sceneId': {
      immediate: true,
      deep: true,
      handler(newVal) {
        this.getExternalServiceProvider()
      }
    }
  },
  mounted() {
    // setTimeout(() => {}, 2000)
  },
  methods: {
    async handleWarehouseDetail(row) {
      // 备件服务不支持查看详情
      if (this.isSpareParts) return
      this.$router.push({
        path: '/inventorySettingManage/warehouseSettingDetail',
        query: {
          warehouseId: row.warehouseId
        }
      })
    },
    async getExternalServiceProvider() {
      const data = await ApiFilingApply.externalServiceProvider({
        orgId: this.listQuery.orgId || '',
        sceneId: this.listQuery.sceneId || ''
      })
      if (data && data.length) {
        this.serviceProviderList = data.map((v) => {
          return {
            value: v.providerTenantId || v.id,
            label: v.name
          }
        })
      }
    },
    async handleDelete(row) {
      await this.$esConfirm({ content: `确定删除该仓库？` })
      // await this.$esConfirm({
      //   title: '删除仓库',
      //   content: `已产生业务，无法删除`
      // })
      try {
        await ApiSystem.warehouseDeleteAPI({ warehouseId: row.warehouseId })
        this.$message.success('删除成功')
        this.queryList()
      } catch (error) {
        error.errMsg && this.$message.error(error.errMsg)
      }
    },
    handleDetails(row) {
      this.productData = JSON.parse(JSON.stringify(row))
      this.visible = true
      this.isdisable = true
    },
    handleEdit(row) {
      // 给需要编辑的表单赋值
      this.productData = JSON.parse(JSON.stringify(row))
      this.visible = true
    },
    // 查询列表
    async queryList() {
      try {
        this.tableLoading = true
        const { result, total } = await ApiSystem.warehousePageAPI(this.listQuery)
        this.tableList = result
        this.total = total
      } catch (error) {
        error.errMsg && this.$message.error(error.errMsg)
      } finally {
        this.tableLoading = false
      }
    },
    // 重置
    resetList() {
      this.listQuery = {
        pageNo: 1,
        pageSize: 10
      }
      this.queryList()
    },
    // 搜索
    onSearch() {
      this.listQuery.pageNo = 1
      this.queryList()
    },
    // 新建仓库
    handleAdd() {
      this.productData = {}
      this.visible = true
      this.isdisable = false
    },
    //2.6 切换显示隐藏
    toggleShowMore() {
      this.isShowMoreSearch = !this.isShowMoreSearch
    },
    // 导出
    handleExport() {
      console.log('导出')
      this.$refs.exportDialog.initColumns({
        url: '/api/drsp_elf/warehouse/custom_export',
        name: '仓库列表.xlsx',
        params: { ...this.listQuery }
      })
    },
    async selectCustomer(e) {
      this.chooseOrg = e
      this.orgName = e.orgName
      this.$set(this.listQuery, 'orgId', e.orgId)
      this.$set(this.listQuery, 'sceneId', '')
      this.$set(this.listQuery, 'visibleTenantId', '')
      this.queryServiceSceneList() // 获取服务场景list
      this.onSearch()
    }, // 获取服务场景list
    async queryServiceSceneList() {
      try {
        const res = await ApiBaseInfo.serviceSceneListAPI({
          orgId: this.listQuery.orgId || ''
        })
        this.serviceSceneList = res.map((item) => {
          return {
            label: item.sceneName,
            value: item.id
          }
        })
      } catch (error) {
        error.errMsg && this.$message.error(error.errMsg)
      }
    }
  }
}
</script>

<style scoped lang="less">
.warehouseList {
  padding: 0;
  .right {
    flex: 1;
    padding: 20px;
    box-sizing: border-box;
    padding: 20px;
    overflow-y: auto;
    white-space: nowrap;
  }
}
</style>
