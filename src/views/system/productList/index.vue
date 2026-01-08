<!--
 * @Author: JPF 1065228100@qq.com
 * @Date: 2024-11-13 10:09:49
 * @LastEditors: JPF 
 * @LastEditTime: 2024-11-21 16:10:27
 * @FilePath: \elf-saas-service-web\src\views\system\productList\index.vue
 * @Description: 货品列表管理
-->
<template>
  <div class="app-container main-page order-page contentSetting productList">
    <div style="display: flex">
      <product-tree @selectOrg="selectOrg" />

      <div class="right">
        <PageTitle :title="`货品列表（${total}）`">
          <el-button type="primary" size="mini" @click="handleAddProduct" v-hasPermission="'add'">新增货品</el-button>
          <el-button type="primary" size="mini" @click="handleImport" v-hasPermission="'import'">导入</el-button>
          <el-button type="primary" size="mini" @click="handleExport" v-hasPermission="'export'">导出</el-button>
        </PageTitle>
        <div class="flex-space-between">
          <el-form size="mini" :inline="true" :model="listQuery" class="form-inline">
            <el-form-item label="">
              <el-input clearable v-model="listQuery.name" placeholder="请输入货品名称"></el-input>
            </el-form-item>
            <el-form-item label="">
              <el-input clearable v-model="listQuery.modelNumber" placeholder="请输入货品型号"></el-input>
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
            <span style="padding-right: 10px">包含停用</span>
            <el-switch
              style="padding-right: 10px"
              :active-value="null"
              :inactive-value="true"
              v-model="listQuery.enableStatus"
              @change="onSearch"
            />
          </div>
        </div>
        <elf-table :column-rules="tableRules" :loading="tableLoading" bold-head :data="productList" align="left">
          <template slot="previewUrl" slot-scope="scope">
            <el-button type="text" v-if="scope.row.previewUrl" @click="handlePreview(scope.row)">预览</el-button>
            <span v-else>--</span>
          </template>
          <template slot="projectIds" slot-scope="scope">
            <span v-if="!scope.row.projectInfos">--</span>
            <template v-else>
              <!-- <el-tag v-for="(item, index) in scope.row.projectInfos" :key="index">{{ item.projectName }}</el-tag> -->
              {{ scope.row.projectInfos.map((item) => item.projectName).join(' , ') }}
            </template>
          </template>
          <template slot="enableStatus" slot-scope="scope">
            <el-tag :type="scope.row.enableStatus ? 'success' : 'info'">
              {{ scope.row.enableStatus ? '启用' : '停用' }}
            </el-tag>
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
      </div>
      <FilterDrawer :visible.sync="isShowMoreSearch" @confirm="onSearch" @reset="onReset">
        <el-form style="width: 80%" size="small" :model="listQuery" ref="productForm">
          <el-form-item label="货品名称：" :label-width="formLabelWidth" prop="name">
            <el-input clearable v-model="listQuery.name" placeholder="请输入货品名称"></el-input>
          </el-form-item>

          <el-form-item label="货品型号：" :label-width="formLabelWidth" prop="modelNumber">
            <el-input clearable v-model="listQuery.modelNumber" placeholder="请输入货品型号"></el-input>
          </el-form-item>

          <el-form-item label="品牌：" :label-width="formLabelWidth" prop="brand">
            <el-input clearable v-model="listQuery.brand" placeholder="请输入货品品牌"></el-input>
          </el-form-item>

          <!-- <el-form-item label="启用状态：" :label-width="formLabelWidth" prop="enableStatus">
            <el-switch v-model="listQuery.enableStatus" :inactive-value="null"></el-switch>
          </el-form-item> -->

          <el-form-item label="项目供货方式：" :label-width="formLabelWidth">
            <el-select clearable style="width: 100%" v-model="listQuery.supplyMode" placeholder="请选择供货方式">
              <el-option label="甲供" value="甲供"></el-option>
              <el-option label="乙供" value="乙供"></el-option>
            </el-select>
          </el-form-item>

          <el-form-item label="采购供应商：" :label-width="formLabelWidth">
            <el-input clearable v-model="listQuery.purchaseSupplier" placeholder="请输入采购供应商"></el-input>
          </el-form-item>
        </el-form>
      </FilterDrawer>
    </div>
    <!-- 使用封装的 ProductDialog 组件 -->
    <ProductDialog
      ref="productDialog"
      :isEdit="isEdit"
      v-if="dialogVisible"
      @close="dialogVisible = false"
      :visible.sync="dialogVisible"
      :productData="selectedProduct"
      @confirm="handleConfirm"
    />
    <upload-product-dialog @success="onSearch" :visible.sync="showDialog" />
    <!-- 图片预览 -->
    <el-image-viewer v-if="showViewer" :on-close="() => (showViewer = false)" :url-list="showImgList" />
  </div>
</template>

<script>
import downLoadFile from '@/utils/downLoadFile'
import ProductDialog from './components/ProductDialog'
import FilterDrawer from '@/components/FilterDrawer/FilterDrawer.vue'
import AdvancedFilter from '@/components/AdvancedFilter/AdvancedFilter.vue'
import Pagination from '@/components/pagination/contentSettingStyle'
import { tableRules } from './components/formdes'
import ElfTable from '@/components/elfTable'
import PageTitle from '@/components/pageTitle'
import ProductTree from './components/ProductTree.vue'
import MenuAction from '@/components/menuAction'
import ApiSystem from '@/apis/system'
import UploadProductDialog from './components/UploadProductDialog.vue'
export default {
  name: 'productList',
  components: {
    ProductTree,
    PageTitle,
    MenuAction,
    ElfTable,
    Pagination,
    AdvancedFilter,
    FilterDrawer,
    ProductDialog,
    UploadProductDialog,
    'el-image-viewer': () => import('element-ui/packages/image/src/image-viewer')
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
        name: '',
        modelNumber: '',
        brand: '',
        enableStatus: true,
        supplyMode: '',
        purchaseSupplier: ''
      },
      productList: [],
      menuList: [
        { label: '详情', elIcon: 'info', eventName: 'details' },
        { label: '编辑', elIcon: 'edit', eventName: 'edit', permission: 'edit' },
        { label: '删除', elIcon: 'delete', eventName: 'delete', permission: 'delete' }
      ],
      isEdit: false,
      groupId: '',
      showDialog: false,
      showViewer: false,
      showImgList: []
    }
  },
  created() {
    this.queryList()
  },
  methods: {
    handlePreview(row) {
      this.showImgList = [row.previewUrl]
      this.showViewer = true
    },
    // 改变表状态
    async changeEquipmentStatus(row) {
      try {
        await ApiSystem.changeEquipmentStatusAPI({
          id: row.id,
          enable: row.enableStatus
        })
        this.queryList()
      } catch (error) {
        error.errMsg && this.$message.error(error.errMsg)
      }
    },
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
        const res = await ApiSystem.getDictEquipmentPage({ groupId: this.groupId, ...this.listQuery, warehouseId: 0 })

        this.productList = res.result
        // this.selectRows = []
        this.total = res.total
      } catch (err) {
        err.errMsg && this.$message.error(err.errMsg)
      } finally {
        this.tableLoading = false
      }
    },
    handleAddProduct() {
      this.selectedProduct = null // 清空数据，进入新增模式
      this.dialogVisible = true
      this.$nextTick(() => {
        this.$refs.productDialog.isdisable = false
        if (this.groupId) {
          this.$set(this.$refs.productDialog.form, 'groupId', this.groupId)
        }
      })
    },
    handleImport() {
      this.showDialog = true
    },
    handleExport() {
      downLoadFile(`/api/drsp_elf/equipment/export`, `货品列表.xlsx`, 'POST', {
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
        enableStatus: true,
        supplyMode: '',
        purchaseSupplier: ''
      }
      this.onSearch()
    },

    handleDetails(row) {
      row.faultImgList = row.previewUrl ? [{ url: row.previewUrl }] : []
      //  row.projectIds
      row.projectIds = row.projectInfos ? row.projectInfos.map((item) => item.projectId) : []
      this.selectedProduct = {
        ...row
      }
      this.dialogVisible = true
      this.$nextTick(() => {
        this.$refs.productDialog.isdisable = true
      })
    },
    handleEdit(row) {
      // 示例的已有货品数据，实际中可能来自于接口请求或表格选择
      row.faultImgList = row.previewUrl ? [{ url: row.previewUrl }] : []
      //  row.projectIds
      row.projectIds = row.projectInfos ? row.projectInfos.map((item) => item.projectId) : []
      this.selectedProduct = {
        ...row
      }
      this.dialogVisible = true
      this.$nextTick(() => {
        this.$refs.productDialog.isdisable = false
      })
    },
    async handleDelete(row) {
      try {
        await this.$confirm(`确认删除${row.name}吗？`, '提示', {
          confirmButtonText: '确定',
          cancelButtonText: '取消',
          type: 'warning'
        })
        await ApiSystem.deleteDictEquipment({ id: row.id })
        this.$message.success('删除成功')
        // 检查当前页是否是最后一页，且数据删除后当前页没有数据时，自动调整到上一页
        if (this.productList.length === 1 && this.listQuery.pageNo > 1) {
          this.listQuery.pageNo-- // 当前页只有一条数据时删除后，跳转到上一页
        }
        this.queryList()
      } catch (error) {
        error.errMsg && this.$message.error(error.errMsg)
      }
    },
    async handleConfirm(product) {
      try {
        product.previewUrl = (product.faultImgList.length && product.faultImgList.at(0).url) || ''

        if (this.selectedProduct) {
          await ApiSystem.modifyDictEquipment(product)
          this.$message.success('修改成功')
        } else {
          await ApiSystem.createDictEquipment(product)
          this.$message.success('新增成功')
        }
        this.dialogVisible = false
        this.queryList()
      } catch (error) {
        error.errMsg && this.$message.error(error.errMsg)
      }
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
