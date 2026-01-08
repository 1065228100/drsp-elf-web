<!-- 库存查询 --删除-->
<template>
  <div class="main-page contentSetting myApplications">
    <div style="display: flex">
      <div class="page-content">
        <!-- 标题 -->
        <PageTitle :title="`库存查询-废弃（${total}）`"> </PageTitle>

        <!-- 分割线 -->
        <el-divider></el-divider>
        <!-- 高级筛选新样式 -->
        <div class="flex-space-between" style="white-space: nowrap">
          <el-form :model="listQuery" ref="queryRef" :inline="true" size="small">
            <FormInput v-model="listQuery.name" placeholder="请输入货品名称" />
            <FormInput v-model="listQuery.modelNumber" placeholder="请输入型号" />

            <el-form-item>
              <el-button type="primary" @click="onSearch()">查询</el-button>
              <el-button @click="resetList()">重置</el-button>
            </el-form-item>
            <el-form-item>
              <AdvancedFilter @click="toggleShowMore" />
            </el-form-item>
          </el-form>
        </div>
        <!-- 表格 -->
        <el-table :data="list" border style="width: 100%" v-loading="tableLoading">
          <el-table-column prop="equipmentName" label="货品名称" sortable width="160" />
          <el-table-column prop="modelNumber" label="型号" sortable min-width="150" />
          <el-table-column prop="modelNumber" label="扩展型号" sortable min-width="150" />
          <el-table-column prop="brand" label="品牌" min-width="200" />
          <el-table-column prop="unit" label="单位" min-width="200" />
          <el-table-column prop="serialFlag" label="序列号" min-width="200">
            <template slot-scope="{ row }">
              {{ row.serialFlag ? '是' : '否' }}
            </template>
          </el-table-column>
          <el-table-column prop="stockNumber" sortable label="库存数量" min-width="150" />
          <el-table-column prop="onTheWayNumber" sortable label="采购在途数量" min-width="150" />
          <el-table-column prop="safetyStockNumber" sortable label="安全库存" min-width="150" />
          <el-table-column prop="needPurchasedNumber" sortable label="库存锁库" min-width="150" />
          <el-table-column prop="needPurchasedNumber" sortable label="货品归属" min-width="150" />
          <el-table-column prop="needPurchasedNumber" sortable label="货品价值" min-width="150" />

          <!-- 操作 -->
          <el-table-column label="操作" width="100" fixed="right">
            <template slot-scope="scope">
              <MenuAction :scope="scope" :menu="menuList" @info="handleGenerate(scope.row)" />
            </template>
          </el-table-column>
        </el-table>
        <Pagination
          :total="total"
          :pageNo.sync="listQuery.pageNo"
          :pageSize.sync="listQuery.pageSize"
          @pageChange="onPageChange"
        />
      </div>
    </div>
    <FilterDrawer :visible.sync="isShowMoreSearch" size="600px" @confirm="onSearch" @reset="resetList">
      <el-form style="padding-top: 10px; width: 80%" label-width="140px">
        <el-form-item label="货品名称：">
          <el-input clearable v-model="listQuery.name" placeholder="请输入货品名称"></el-input>
        </el-form-item>
        <el-form-item label="型号：">
          <el-input clearable v-model="listQuery.modelNumber" placeholder="请输入型号"></el-input>
        </el-form-item>
        <el-form-item label="品牌：">
          <el-input clearable v-model="listQuery.brand" placeholder="请输入品牌"></el-input>
        </el-form-item>
      </el-form>
    </FilterDrawer>
  </div>
</template>

<script>
import { purchaseEquipmentStatPage } from '@/apis/settlementCenter'

import AdvancedFilter from '@/components/AdvancedFilter/AdvancedFilter.vue'
import FilterDrawer from '@/components/FilterDrawer/FilterDrawer.vue'
import { FormInput } from '@/components/form'
import Pagination from '@/components/pagination/index'
import MenuAction from '@/components/menuAction'

import { formatter } from '@/utils/util'
import PageTitle from '@/components/pageTitle'

export default {
  name: 'inventoryQuery',
  components: {
    AdvancedFilter,
    FilterDrawer,
    FormInput,
    Pagination,
    PageTitle,
    MenuAction
  },
  props: {},
  data() {
    return {
      formatter,
      listQuery: {
        pageNo: 1,
        pageSize: 10
      },
      total: 0,
      isShowMoreSearch: false,
      tableLoading: false,

      uploadVisible: false, // 导入弹窗显示状态
      list: [],
      menuList: [
        {
          label: '生成采购单',
          elIcon: 'info',
          eventName: 'info',
          permission: 'add'
        }
      ]
    }
  },
  computed: {},
  watch: {},
  filters: {},
  created() {
    this.getTableData()
  },
  activated() {},
  methods: {
    async getTableData() {
      try {
        this.tableLoading = true
        const res = await purchaseEquipmentStatPage({ ...this.listQuery })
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
