<!-- 采购任务汇总列表 -->
<template>
  <div class="main-page contentSetting myApplications">
    <div style="display: flex">
      <product-tree @selectOrg="selectOrg" />
      <div class="page-content">
        <!-- 标题 -->
        <PageTitle :title="`采购任务汇总列表（${total}）`">
          <el-button type="primary" size="mini" v-hasPermission="'add'" @click="handleBatchGenerate"
            >生成采购单</el-button
          >
        </PageTitle>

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
        <el-table
          :data="list"
          border
          style="width: 100%"
          v-loading="tableLoading"
          @selection-change="handleSelectionChange"
          @sort-change="handleSortChange"
        >
          <el-table-column type="selection" width="55" />
          <el-table-column prop="equipmentName" label="货品名称" width="160" show-overflow-tooltip />

          <el-table-column prop="brand" label="品牌" min-width="200" show-overflow-tooltip />

          <el-table-column prop="modelNumber" label="型号" min-width="150" show-overflow-tooltip />
          <el-table-column prop="undistributedNumber" label="申请未分配数" min-width="150" show-overflow-tooltip />
          <el-table-column prop="stockNumber" label="可用库存数量" min-width="150" show-overflow-tooltip />
          <el-table-column prop="onTheWayNumber" label="在途数量" min-width="150" show-overflow-tooltip />
          <el-table-column prop="safetyStockNumber" label="安全库存" min-width="150"></el-table-column>
          <el-table-column
            prop="needPurchasedNumber"
            sortable="custom"
            label="需采购数量"
            min-width="150"
          ></el-table-column>

          <!-- 操作 -->
          <el-table-column label="操作" width="100" fixed="right">
            <template slot-scope="scope">
              <!-- <el-button type="text" v-hasPermission="'add'" @click="handleGenerate(scope.row)">生成采购单</el-button> -->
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
import ProductTree from '@/views/system/productList/components/ProductTree.vue'

import AdvancedFilter from '@/components/AdvancedFilter/AdvancedFilter.vue'
import FilterDrawer from '@/components/FilterDrawer/FilterDrawer.vue'
import { FormInput } from '@/components/form'
import Pagination from '@/components/pagination/index'
import MenuAction from '@/components/menuAction'

import dayjs from 'dayjs'
import { formatter } from '@/utils/util'
import PageTitle from '@/components/pageTitle'

export default {
  name: 'purchaseTaskSummaryList',
  components: {
    AdvancedFilter,
    FilterDrawer,
    FormInput,
    Pagination,
    PageTitle,
    MenuAction,
    ProductTree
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
      multipleSelection: [],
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
  filters: {
    formatterDate(val, format = 'YYYY-MM-DD') {
      return val ? dayjs(+val).format(format) : '--'
    }
  },
  created() {
    this.getTableData()
  },
  activated() {},
  methods: {
    //
    selectOrg(data) {
      if (data.groupId === '全部设备类型') {
        this.listQuery.groupId = ''
      } else {
        this.listQuery.groupId = data.groupId
      }
      this.onSearch()
    },
    handleSelectionChange(val) {
      this.multipleSelection = val
    },
    // 批量生成 采购单
    async handleBatchGenerate() {
      // if (this.multipleSelection.length === 0) {
      //   this.$message.error('请选择要生成采购单的任务')
      //   return
      // }
      const purchaseEquipments = this.multipleSelection.map((item) => {
        return {
          ...item,
          auxiliaryEquipmentId: item.equipmentTypeId,
          cooperateDataFlag: false,
          amount: 0,
          purchaseUnitPrice: 0,
          purchaseNumber: item.needPurchasedNumber
        }
      })
      await this.$esConfirm({ content: `确定生成采购单？` })
      // 存入sessionStorage
      sessionStorage.setItem('purchaseEquipments', JSON.stringify(purchaseEquipments))
      this.goToGenerate()
    },
    // 生成单个采购单
    async handleGenerate(row) {
      await this.$esConfirm({ content: `确定生成采购单？` })
      const item = {
        ...row,
        auxiliaryEquipmentId: row.equipmentTypeId,
        cooperateDataFlag: false,
        amount: 0,
        purchaseUnitPrice: 0,
        purchaseNumber: row.needPurchasedNumber
      }
      const purchaseEquipments = []
      purchaseEquipments.push(item)
      // 存入sessionStorage
      sessionStorage.setItem('purchaseEquipments', JSON.stringify(purchaseEquipments))
      this.goToGenerate()
    },
    // 生成采购单  跳转
    goToGenerate() {
      this.$router.push({
        path: '/purchaseManage/purchaseOrderDetail',
        query: { source: 'purchaseTaskSummaryList' }
      })
    },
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
        status: null,
        groupId: this.groupId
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
    },
    handleSortChange({ prop, order }) {
      if (prop === 'needPurchasedNumber') {
        if (order === 'ascending') {
          this.listQuery.needPurchasedNumberOrder = 'ASC'
        } else if (order === 'descending') {
          this.listQuery.needPurchasedNumberOrder = 'DESC'
        } else {
          this.listQuery.needPurchasedNumberOrder = null
        }
        this.onSearch()
      }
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
