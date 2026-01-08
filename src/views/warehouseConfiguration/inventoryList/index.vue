<!-- 备件列表 -->
<template>
  <div class="app-container main-page order-page contentSetting inventoryList">
    <BackToLastPage ref="backToLastPage" style="box-shadow: unset" title="仓库详情" :lastPageUrl="lastPageUrl" />
    <inventory-content />
    <div style="display: flex; height: calc(85%)">
      <product-tree @selectOrg="selectOrg" />

      <div class="right">
        <PageTitle :title="`备件列表（${total}）`">
          <el-button type="primary" size="mini" @click="handleExport" v-hasPermission="'export'">导出</el-button>
        </PageTitle>
        <div class="flex-space-between">
          <el-form @submit.native.prevent size="mini" :inline="true" :model="listQuery" class="form-inline">
            <el-form-item label="">
              <el-input
                clearable
                v-model="listQuery.name"
                @keyup.enter.native="onSearch"
                placeholder="请输入名称"
              ></el-input>
            </el-form-item>

            <el-form-item>
              <el-button type="primary" @click="onSearch">查询</el-button>
              <el-button @click="onReset">重置</el-button>
            </el-form-item>
            <el-form-item>
              <AdvancedFilter @click="toggleShowMore" />
            </el-form-item>
          </el-form>
          <div class="fec" style="padding-bottom: 10px">
            <span style="padding-right: 10px">包含下级</span>
            <el-switch style="padding-right: 10px" v-model="listQuery.includeChildAll" @change="onSearch" />
          </div>
        </div>
        <elf-table :column-rules="tableRules" :loading="tableLoading" bold-head :data="inventoryList" align="left">
          <template slot="name" slot-scope="scope">
            <el-button type="text" @click="handleDetails(scope.row)">{{ scope.row.name }}</el-button>
          </template>
          <template slot="operations" slot-scope="scope">
            <MenuAction :scope="scope" :menu="menuList" @details="handleDetails(scope.row)"></MenuAction>
          </template>
        </elf-table>
        <pagination
          :total="total"
          :pageNo.sync="listQuery.pageNo"
          :pageSize.sync="listQuery.pageSize"
          @pageChange="queryList"
          padding="20px 20px 0 20px"
        />
      </div>
      <FilterDrawer :visible.sync="isShowMoreSearch" @confirm="onSearch" @reset="onReset">
        <el-form style="width: 80%" size="small" :model="listQuery" ref="productForm">
          <el-form-item label="产品名称：" :label-width="formLabelWidth" prop="name">
            <el-input clearable v-model="listQuery.name" placeholder="请输入产品名称"></el-input>
          </el-form-item>

          <el-form-item label="产品型号：" :label-width="formLabelWidth" prop="modelNumber">
            <el-input clearable v-model="listQuery.modelNumber" placeholder="请输入产品型号"></el-input>
          </el-form-item>

          <el-form-item label="品牌：" :label-width="formLabelWidth" prop="brand">
            <el-input clearable v-model="listQuery.brand" placeholder="请输入产品品牌"></el-input>
          </el-form-item>
        </el-form>
      </FilterDrawer>
    </div>
  </div>
</template>

<script>
import downLoadFile from '@/utils/downLoadFile'
import BackToLastPage from '@/components/backToLastPage/index'

import FilterDrawer from '@/components/FilterDrawer/FilterDrawer.vue'
import AdvancedFilter from '@/components/AdvancedFilter/AdvancedFilter.vue'
import Pagination from '@/components/pagination/contentSettingStyle'
import { tableRules, otherTableRules } from './components/formdes'
import ElfTable from '@/components/elfTable'
import PageTitle from '@/components/pageTitle'
import ProductTree from '@/views/system/productList/components/ProductTree.vue'
import MenuAction from '@/components/menuAction'
import ApiSystem from '@/apis/system'
import InventoryContent from './components/InventoryContent.vue'
export default {
  name: 'inventoryList',
  components: {
    ProductTree,
    PageTitle,
    MenuAction,
    ElfTable,
    Pagination,
    AdvancedFilter,
    FilterDrawer,
    InventoryContent,
    BackToLastPage
  },
  data() {
    return {
      isShowMoreSearch: false,
      total: 0,

      tableLoading: false,
      dialogVisible: false,
      selectedProduct: null,
      formLabelWidth: '120px',
      listQuery: {
        pageNo: 1,
        pageSize: 10,
        name: '',
        modelNumber: '',
        brand: '',
        includeChildAll: true,
        supplyMode: '',
        purchaseSupplier: ''
      },
      inventoryList: [],
      menuList: [{ label: '详情', elIcon: 'info', eventName: 'details' }],
      isEdit: false,
      groupId: '',
      showDialog: false
    }
  },
  created() {
    this.queryList()
  },
  computed: {
    tableRules() {
      if (this.type != 1) {
        return otherTableRules
      }
      return tableRules
    },
    warehouseId() {
      return this.$route.query.warehouseId
    },
    cooperateTenantId() {
      return this.$route.query.cooperateTenantId
    },
    type() {
      return this.$route.query.type
    },

    lastPageUrl() {
      return this.$route.query.back || '/InventoryManagement/warehouseStock'
    }
  },
  methods: {
    //
    selectOrg(data) {
      this.groupId = data.groupId
      this.onSearch()
    },
    // 切换更多搜索
    toggleShowMore() {
      this.isShowMoreSearch = !this.isShowMoreSearch
    },
    //进场请求 - 获取器材列表
    async queryList() {
      try {
        this.tableLoading = true
        const res = await ApiSystem.getDictEquipmentPage({
          groupId: this.groupId,
          ...this.listQuery,
          warehouseId: this.warehouseId,
          cooperateTenantId: this.cooperateTenantId
        })

        this.inventoryList = res.result
        // this.selectRows = []
        this.total = res.total
      } catch (err) {
        err.errMsg && this.$message.error(err.errMsg)
      } finally {
        this.tableLoading = false
      }
    },

    handleExport() {
      downLoadFile(`/api/drsp_elf/equipment/export`, `产品列表.xlsx`, 'POST', {
        groupId: this.groupId,
        ...this.listQuery
      })
    },
    onSearch() {
      this.listQuery.pageNo = 1
      this.queryList()
    },
    onReset() {
      this.listQuery = {
        pageNo: 1,
        pageSize: 10,
        name: '',
        modelNumber: '',
        brand: '',
        includeChildAll: true,
        supplyMode: '',
        purchaseSupplier: ''
      }
      this.onSearch()
    },

    handleDetails(row) {
      this.$perHistory.push({
        key: this.$pathKeys.SparePartsDetail,
        query: {
          back: this.buildBackUrl(),
          // 类型
          groupName: row.groupName,
          // 名称
          equipmentName: row.equipmentName,
          // 型号
          modelNumber: row.modelNumber,
          // 品牌
          brand: row.brand,
          // 库存数量
          storeQuantity: row.storeQuantity,
          // id
          equipmentId: row.equipmentId,
          canUsedQuantity: row.canUsedQuantity,
          cooperateQuantity: row.cooperateQuantity,
          type: this.type
        }
      })
    },
    buildBackUrl() {
      const { warehouseId, type, cooperateTenantId } = this

      // 验证参数并设置默认值
      const params = {
        warehouseId: warehouseId || '',
        type: type || '',
        cooperateTenantId: cooperateTenantId || ''
      }
      // 使用 URLSearchParams 安全构建查询参数
      const queryParams = new URLSearchParams(params).toString()
      return `/InventoryManagement/inventoryList?${queryParams}`
    }
  }
}
</script>

<style scoped lang="less">
.inventoryList {
  padding: 0;
}
.right {
  flex: 1;
  padding: 20px;
  box-sizing: border-box;
  padding: 20px;
  overflow-y: auto;
  white-space: nowrap;
}
.form-inline {
  position: relative;
  display: flex;
  align-items: center;
  // flex-wrap: wrap;
  gap: 10px;
}
.switch {
  margin-left: auto;
}
.inventory-list-container {
  display: flex;
  height: 100%;
}
</style>
