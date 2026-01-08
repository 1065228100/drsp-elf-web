<!-- 信息化-设备信息管理 -->

<template>
  <div class="app-container main-page order-page contentSetting productList">
    <div style="display: flex">
      <product-tree :getInformatization="true" @selectOrg="selectOrg" />

      <div class="right">
        <PageTitle :title="`产品列表（${total}）`">
          <el-button type="primary" size="mini" @click="updateEquipment" v-hasPermission="'updateEquipment'"
            >刷新</el-button
          >
          <!-- <el-button type="primary" size="mini" @click="handleExport" v-hasPermission="'export'">导出</el-button> -->
        </PageTitle>
        <div class="flex-space-between">
          <el-form size="mini" :inline="true" :model="listQuery" class="form-inline">
            <el-form-item label="">
              <el-input clearable v-model="listQuery.equipmentName" placeholder="请输入名称"></el-input>
            </el-form-item>
            <el-form-item label="">
              <el-input clearable v-model="listQuery.modelNumber" placeholder="请输入型号"></el-input>
            </el-form-item>
            <el-form-item label="">
              <el-input clearable v-model="listQuery.projectName" placeholder="项目名称"></el-input>
            </el-form-item>
            <el-form-item>
              <el-button type="primary" @click="onSearch">查询</el-button>
              <el-button @click="onReset">重置</el-button>
            </el-form-item>
            <el-form-item>
              <AdvancedFilter @click="toggleShowMore" />
            </el-form-item>
          </el-form>
        </div>
        <elf-table :column-rules="tableRules" :loading="tableLoading" bold-head :data="productList" align="left">
          <template slot="operations" slot-scope="scope">
            <MenuAction
              :scope="scope"
              :menu="menuList"
              @details="handleDetails(scope.row)"
              @edit="handleEdit(scope.row)"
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
      </div>
      <FilterDrawer :visible.sync="isShowMoreSearch" @confirm="onSearch" @reset="onReset">
        <el-form style="width: 80%" size="small" :model="listQuery" ref="productForm">
          <el-form-item label="名称：" :label-width="formLabelWidth" prop="equipmentName">
            <el-input clearable v-model="listQuery.equipmentName" placeholder="请输入名称"></el-input>
          </el-form-item>

          <el-form-item label="型号：" :label-width="formLabelWidth" prop="modelNumber">
            <el-input clearable v-model="listQuery.modelNumber" placeholder="请输入型号"></el-input>
          </el-form-item>
          <el-form-item label="项目名称：" :label-width="formLabelWidth">
            <el-input clearable v-model="listQuery.projectName" placeholder="项目名称"></el-input>
          </el-form-item>
          <el-form-item label="品牌：" :label-width="formLabelWidth" prop="brand">
            <el-input clearable v-model="listQuery.brand" placeholder="请输入品牌"></el-input>
          </el-form-item>

          <el-form-item label="采购供应商：" :label-width="formLabelWidth">
            <el-input clearable v-model="listQuery.purchaseSupplier" placeholder="请输入采购供应商"></el-input>
          </el-form-item>
        </el-form>
      </FilterDrawer>
    </div>
    <EditDialog :visible.sync="editDialogVisible" :row-data="selectedRow" @success="queryList" />
  </div>
</template>

<script>
import downLoadFile from '@/utils/downLoadFile'
import FilterDrawer from '@/components/FilterDrawer/FilterDrawer.vue'
import AdvancedFilter from '@/components/AdvancedFilter/AdvancedFilter.vue'
import Pagination from '@/components/pagination/contentSettingStyle'
import { tableRules } from './components/formdes'
import ElfTable from '@/components/elfTable'
import PageTitle from '@/components/pageTitle'
import ProductTree from '@/views/system/productList/components/ProductTree.vue'
import MenuAction from '@/components/menuAction'
import ApiSystem from '@/apis/system'
import EditDialog from './components/EditDialog.vue'
import ApiOrder from '@/apis/order'

export default {
  name: 'deviceInfoManagement',
  components: {
    ProductTree,
    PageTitle,
    MenuAction,
    ElfTable,
    Pagination,
    AdvancedFilter,
    FilterDrawer,
    EditDialog
    // ProductDialog,
    // UploadProductDialog
  },
  data() {
    return {
      isShowMoreSearch: false,
      total: 0,
      tableRules,
      tableLoading: false,
      dialogVisible: false,
      selectedProduct: null,
      formLabelWidth: '120px',
      listQuery: {
        pageNo: 1,
        pageSize: 10,
        equipmentName: '',
        modelNumber: '',
        queryAllFlag: true
      },
      productList: [],
      menuList: [
        { label: '详情', elIcon: 'info', eventName: 'details' },
        {
          label: '编辑',
          elIcon: 'edit',
          eventName: 'edit',
          permission: 'edit'
        }
      ],
      groupId: '',
      editDialogVisible: false,
      selectedRow: null
    }
  },
  created() {
    this.queryList()
  },
  methods: {
    updateEquipment() {
      this.queryList()
    },

    //
    selectOrg(data) {
      console.log(data.groupName)
      if (data.groupName === '全部设备类型') {
        this.listQuery.equipmentCategory = ''
      } else {
        this.listQuery.equipmentCategory = data.groupName
      }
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
        const res = await ApiOrder.getInformatizationEquipmentPage({
          ...this.listQuery,
          queryLocalStoreFlag: true
        })

        this.productList = res.result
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
        queryAllFlag: true
      }
      this.onSearch()
    },

    // 详情
    handleDetails(row) {
      this.$perHistory.push({
        key: this.$pathKeys.InformatizationEquipmentDetails,
        query: {
          equipmentName: row.equipmentName,
          brand: row.brand,
          modelNumber: row.modelNumber,
          back: this.$route.fullPath
        }
      })
    },
    // 编辑
    handleEdit(row) {
      this.selectedRow = row
      this.editDialogVisible = true
    }
  }
}
</script>

<style scoped lang="less">
.productList {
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
</style>
