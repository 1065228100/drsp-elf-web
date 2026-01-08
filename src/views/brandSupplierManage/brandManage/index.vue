<!-- 品牌管理 -->
<template>
  <div class="main-page contentSetting myApplications">
    <div style="display: flex">
      <div class="page-content">
        <PageTitle :title="`品牌列表（${total}）`">
          <el-button type="primary" @click="handleImport" v-hasPermission="'import'">导入</el-button>
          <el-button type="primary" @click="handleExport" v-hasPermission="'export'">导出</el-button>
          <el-button type="primary" @click="handleOpenDialog()" v-hasPermission="'add'">新建品牌</el-button>
        </PageTitle>

        <!-- 高级筛选新样式 -->
        <div class="flex-space-between" style="white-space: nowrap">
          <el-form :model="listQuery" ref="queryRef" :inline="true" size="small">
            <FormInput v-model="listQuery.brandCode" placeholder="请输入品牌编号" />
            <FormInput v-model="listQuery.brandName" placeholder="请输入品牌名称" />
            <el-form-item>
              <el-button type="primary" @click="onSearch()">查询</el-button>
              <el-button @click="resetList()">重置</el-button>
            </el-form-item>
            <el-form-item>
              <AdvancedFilter @click="toggleShowMore" />
            </el-form-item>
          </el-form>
          <div class="fec" style="padding-bottom: 10px">
            <span style="padding-right: 10px">包含失效</span>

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
        <el-table :data="tableList" border style="width: 100%" v-loading="tableLoading">
          <el-table-column type="index" label="序号" width="160" :formatter="formatter" />
          <el-table-column prop="brandCode" label="品牌编号" min-width="200" :formatter="formatter" />
          <el-table-column prop="brandName" label=" 品牌名称" min-width="150" :formatter="formatter" />
          <el-table-column prop="brandDesc" label="品牌描述" min-width="150" :formatter="formatter"></el-table-column>
          <!-- 状态 -->
          <el-table-column label="状态" width="80">
            <template slot-scope="scope">
              <span>{{ scope.row.status === 1 ? '有效' : '无效' }}</span>
            </template>
          </el-table-column>
          <el-table-column prop="informationCode" label="贯标编号" min-width="120" :formatter="formatter" />
          <el-table-column prop="modifier" label="更新人" min-width="150" :formatter="formatter" />
          <el-table-column prop="modifyTime" label="更新时间" min-width="120" :formatter="formatterDateTime" />
          <!-- 操作 -->
          <el-table-column label="操作" width="100" fixed="right">
            <template slot-scope="scope">
              <MenuAction
                :scope="scope"
                :menu="menuList"
                @info="handleOpenDialog(scope.row)"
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
        <el-form-item label="品牌编号：">
          <el-input clearable v-model="listQuery.brandCode" placeholder="请输入品牌编号"></el-input>
        </el-form-item>
        <el-form-item label="品牌名称：">
          <el-input clearable v-model="listQuery.brandName" placeholder="请输入品牌名称"></el-input>
        </el-form-item>
        <el-form-item label="贯标编号：">
          <el-input clearable v-model="listQuery.informationCode" placeholder="请输入贯标编号"></el-input>
        </el-form-item>

        <el-form-item label="状态：">
          <el-select class="full-width" v-model="listQuery.status" placeholder="请选择" clearable>
            <el-option label="过期" :value="0"></el-option>
            <el-option label="有效" :value="1"></el-option>
          </el-select>
        </el-form-item>
      </el-form>
    </FilterDrawer>

    <upload-dialog
      downloadUrl="https://imyxg.oss-cn-hangzhou.aliyuncs.com/drsp/import/brand_import_template.xlsx"
      :visible.sync="uploadVisible"
      title="导入品牌"
      uploadUrl="/drsp_elf/brand_supplier/brand/import"
      @success="onSearch"
    />

    <!-- 品牌详情弹窗 -->
    <brand-dialog :visible.sync="dialogVisible" :dialogData.sync="dialogData" @success="onSearch" />
  </div>
</template>

<script>
import { brandPage, brandDelete } from '@/apis/settlementCenter'
import UploadDialog from '@/views/InvoiceInfoManage/CustomerInvoiceData/components/UploadDialog.vue'
import PageTitle from '@/components/pageTitle'
import AdvancedFilter from '@/components/AdvancedFilter/AdvancedFilter.vue'
import FilterDrawer from '@/components/FilterDrawer/FilterDrawer.vue'
import { FormSelect, FormInput } from '@/components/form'
import MenuAction from '@/components/menuAction'
import Pagination from '@/components/pagination/index'
import downLoadFile from '@/utils/downLoadFile'
import { formatter, formatterDateTime } from '@/utils/util'
import BrandDialog from '@/views/brandSupplierManage/brandManage/components/BrandDialog.vue'

export default {
  name: 'brandManage',
  components: {
    PageTitle,
    AdvancedFilter,
    FilterDrawer,
    FormSelect,
    FormInput,
    MenuAction,
    Pagination,
    UploadDialog,
    BrandDialog
  },
  props: {},
  data() {
    return {
      formatter,
      formatterDateTime,
      listQuery: {
        pageNo: 1,
        pageSize: 10,
        status: null
      },
      total: 0,
      isShowMoreSearch: false,
      tableLoading: false,
      menuList: [
        {
          label: '详情',
          elIcon: 'info',
          eventName: 'info'
        },
        {
          label: '删除',
          elIcon: 'delete',
          eventName: 'delete',
          permission: 'delete'
        }
      ],
      uploadVisible: false, // 导入弹窗显示状态
      tableList: [],
      dialogData: {},
      dialogVisible: false
    }
  },
  computed: {},
  watch: {},
  created() {
    this.getTableData()
  },

  methods: {
    // 导出
    handleExport() {
      const url = `/api/drsp_elf/brand_supplier/brand/export`
      const str = `品牌列表.xlsx`
      downLoadFile(url, str, 'POST', {
        ...this.listQuery
      })
    },
    // 导入
    handleImport() {
      this.uploadVisible = true
    },

    //    新增、编辑
    handleOpenDialog(row = {}) {
      this.dialogData = { ...row }
      this.dialogVisible = true
    },
    async getTableData() {
      try {
        this.tableLoading = true
        const res = await brandPage({ ...this.listQuery })
        this.tableList = res.result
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
      await this.$esConfirm({ content: `确定删除当前品牌？` })
      try {
        await brandDelete({
          brandId: row.brandId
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
