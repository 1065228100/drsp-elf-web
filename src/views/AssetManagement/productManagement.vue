<!-- 产品管理 -->
<template>
  <div>
    <div class="content-background">
      <div class="content-background-list-bg">
        <el-button v-hasPermission="'add'" size="small" type="primary" @click="addVendorManagement">新增</el-button>
        <div style="height: 20px"></div>
        <elf-table :column-rules="tableRules" :loading="tableLoading" bold-head :data="dataList" align="left">
          <template slot="assetType" slot-scope="{ row }">
            <div>{{ getAssetTypeName(row) }}</div>
          </template>
          <template slot="operation" slot-scope="{ row }">
            <el-button
              v-hasPermission="'delete'"
              style="color: #f56c6c"
              type="text"
              size="mini"
              @click="deleteVendorManagement(row)"
              >删除</el-button
            >
            <el-button v-hasPermission="'edit'" type="text" size="mini" @click="editVendorManagement(row)"
              >编辑</el-button
            >
          </template>
        </elf-table>
        <pagination
          :total="listQuery.total"
          :pageNo.sync="listQuery.pageNo"
          :pageSize.sync="listQuery.pageSize"
          @pageChange="queryList"
          padding="20px 20px 0 20px"
        />
      </div>
    </div>
    <ProductManagementDialog
      v-if="showDialog"
      v-model="showDialog"
      :dataObj="itemObj"
      @refreshList="onSearch"
    ></ProductManagementDialog>
  </div>
</template>

<script>
import ElfTable from '@/components/elfTable'
import Pagination from '@/components/pagination/contentSettingStyleNew'
import ProductManagementDialog from '@/views/AssetManagement/components/dialogs/productManagementDialog.vue'
import { productTableRules } from '@/views/AssetManagement/js/dataJs.js'
import { assetTypeMap } from '@/views/AssetManagement/js/dataJs.js'
import ApiDevice from '@/apis/device.js'
import { deepCopy } from '@/utils/index.js'
export default {
  name: 'ProductManagement',
  components: { ElfTable, Pagination, ProductManagementDialog },
  props: {},
  data() {
    return {
      tableRules: productTableRules,
      assetTypeMap,
      tableLoading: false,
      listQuery: { keyword: '', total: 0, pageNo: 1, pageSize: 10 },
      dataList: [],
      showDialog: false,
      itemObj: {}
    }
  },
  computed: {},
  watch: {},
  created() {
    this.queryList()
  },
  methods: {
    getAssetTypeName(obj) {
      let item = this.assetTypeMap[obj.assetType] || {}
      return item.label || ''
    },
    onSearch() {
      this.listQuery.pageNo = 1
      this.queryList()
    },
    queryList() {
      this.tableLoading = true
      ApiDevice.productPage(this.listQuery)
        .then((res) => {
          this.tableLoading = false
          let resObj = res || {}
          this.dataList = resObj.result || []
          this.listQuery.total = resObj.total || 0
        })
        .catch((err) => {
          this.tableLoading = false
          err.errMsg && this.$message.error(err.errMsg)
        })
    },
    addVendorManagement() {
      this.itemObj = {}
      this.showDialog = true
    },
    deleteVendorManagement(row) {
      let name = row.productName || ''
      this.$esConfirm({ content: `确定删除 “${name}” ？` })
        .then(() => {
          this.productDelete(row.productId)
        })
        .catch(() => {})
    },
    editVendorManagement(row) {
      this.itemObj = deepCopy(row)
      this.showDialog = true
    },
    productDelete(productId) {
      this.tableLoading = true
      ApiDevice.productDelete({ productId: productId })
        .then(() => {
          this.tableLoading = false
          this.$message.success('删除成功')
          this.queryList()
        })
        .catch((err) => {
          this.tableLoading = false
          err.errMsg && this.$message.error(err.errMsg)
        })
    }
  }
}
</script>

<style lang="scss" scoped>
.content-background {
  display: flex;
  flex-direction: column;
  height: 100%;
  .content-background-list-bg {
    background: #fff;
    border-radius: 4px;
    padding: 20px;
  }
}
</style>
