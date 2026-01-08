<!-- 备件详情 -->
<template>
  <div class="sparePartsDetail">
    <BackToLastPage ref="backToLastPage" title="备件详情" :lastPageUrl="lastPageUrl" />
    <div class="sparePartsDetail-title">
      <el-row :gutter="20">
        <el-col :span="6">
          <div class="row-1">
            名称：<span class="ml16">{{ equipmentName }}</span>
          </div>
        </el-col>
        <el-col :span="6">
          <div class="row-1">
            类型：<span class="ml16">{{ groupName }}</span>
          </div>
        </el-col>
        <el-col :span="6">
          <div class="row-1">
            型号：<span class="ml16">{{ modelNumber }}</span>
          </div>
        </el-col>
        <el-col :span="6">
          <div class="row-1">
            品牌：<span class="ml16">{{ brand }}</span>
          </div>
        </el-col>
        <el-col :span="6">
          <div class="row-1">
            总库存：<span class="ml16">{{ storeQuantity }}</span>
          </div>
        </el-col>
        <el-col :span="6">
          <div class="row-1">
            在库库存：<span class="ml16">{{ canUsedQuantity }}</span>
          </div>
        </el-col>
        <el-col :span="6" v-if="type == '1'">
          <div class="row-1">
            外协库存：<span class="ml16">{{ cooperateQuantity }}</span>
          </div>
        </el-col>
      </el-row>
    </div>
    <div class="sparePartsDetail-content contentSetting">
      <PageTitle :title="`备件详情`">
        <el-button type="primary" size="mini" @click="handleExport" v-hasPermission="'export'">导出</el-button>
      </PageTitle>
      <!-- <div class="flex-space-between">
        <el-form size="mini" :inline="true" :model="listQuery" class="form-inline">
          <el-form-item label="">
            <el-input clearable v-model="listQuery.orderNo" placeholder="请输入单号"></el-input>
          </el-form-item>

          <el-form-item>
            <el-button type="primary" @click="onSearch">查询</el-button>
            <el-button @click="onReset">重置</el-button>
          </el-form-item>
          <el-form-item>
            <AdvancedFilter @click="toggleShowMore" />
          </el-form-item>
        </el-form>
      </div> -->
      <elf-table :column-rules="tableRules" :loading="tableLoading" bold-head :data="inventoryList" align="left">
        <template slot="orderNo" slot-scope="scope">
          <!-- 可跳转文字按钮 -->
          <el-link
            :disabled="scope.row.stockType === 'ORDER_CIRCULATION'"
            type="primary"
            :underline="false"
            @click="handleDetails(scope.row)"
            >{{ scope.row.orderNo }}</el-link
          >
        </template>
        <template slot="operations" slot-scope="scope">
          <MenuAction :scope="scope" :menu="menuList" @details="handleDetails(scope.row)"></MenuAction>
        </template>
      </elf-table>
      <!-- <pagination
        :total="total"
        :pageNo.sync="listQuery.pageNo"
        :pageSize.sync="listQuery.pageSize"
        @pageChange="queryList"
        padding="20px 20px 0 20px"
      /> -->
    </div>
    <FilterDrawer :visible.sync="isShowMoreSearch" @confirm="onSearch" @reset="onReset">
      <el-form style="width: 80%" size="small" :model="listQuery" ref="productForm">
        <el-form-item label="单号：" :label-width="formLabelWidth" prop="orderNo">
          <el-input clearable v-model="listQuery.orderNo" placeholder="请输入单号"></el-input>
        </el-form-item>

        <el-form-item label="单据类型：" :label-width="formLabelWidth" prop="modelNumber">
          <el-select v-model="listQuery.supplyMode" placeholder="请选择单据类型">
            <el-option label="采购入库" value="PURCHASE_IN"></el-option>
            <el-option label="利旧入库" value="REUSE_IN"></el-option>
            <el-option label="盘点入库" value="INVENTORY_IN"></el-option>
            <el-option label="正常出库" value="NORMAL_OUT"></el-option>
            <el-option label="损耗出库" value="LOSS_OUT"></el-option>
            <el-option label="盘点出库" value="INVENTORY_OUT"></el-option>
          </el-select>
        </el-form-item>

        <el-form-item label="类型：" :label-width="formLabelWidth" prop="brand">
          <el-select v-model="listQuery.flowType" placeholder="请选择类型">
            <el-option label="出库" value="STOCK_OUT"></el-option>
            <el-option label="入库" value="STOCK_IN"></el-option>
            <el-option label="流转" value="CIRCULATION"></el-option>
          </el-select>
        </el-form-item>
      </el-form>
    </FilterDrawer>
  </div>
</template>

<script>
import downLoadFile from '@/utils/downLoadFile'
import BackToLastPage from '@/components/backToLastPage/index'

import FilterDrawer from '@/components/FilterDrawer/FilterDrawer.vue'
import AdvancedFilter from '@/components/AdvancedFilter/AdvancedFilter.vue'
import Pagination from '@/components/pagination/contentSettingStyle'
import { sparePartsDetailTableRules } from './components/formdes'
import ElfTable from '@/components/elfTable'
import PageTitle from '@/components/pageTitle'
import ProductTree from '@/views/system/productList/components/ProductTree.vue'
import MenuAction from '@/components/menuAction'
import warehouseApi from '@/apis/warehouse'

import InventoryContent from './components/InventoryContent.vue'

export default {
  name: 'sparePartsDetail',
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
  props: {},
  data() {
    return {
      tableRules: sparePartsDetailTableRules,
      isShowMoreSearch: false,
      total: 0,

      tableLoading: false,
      dialogVisible: false,
      selectedProduct: null,
      formLabelWidth: '120px',
      listQuery: {
        pageNo: 1,
        pageSize: 999
      },
      inventoryList: [],
      menuList: [{ label: '详情', elIcon: 'info', eventName: 'details' }],
      isEdit: false,
      groupId: '',
      showDialog: false
    }
  },
  computed: {
    lastPageUrl() {
      return this.$route.query.back || '/inventoryList'
    },

    groupName() {
      return this.$route.query.groupName
    },
    equipmentName() {
      return this.$route.query.equipmentName
    },
    modelNumber() {
      return this.$route.query.modelNumber
    },
    brand() {
      return this.$route.query.brand
    },
    storeQuantity() {
      return this.$route.query.storeQuantity
    },
    equipmentId() {
      return this.$route.query.equipmentId
    },
    canUsedQuantity() {
      return this.$route.query.canUsedQuantity
    },
    cooperateQuantity() {
      return this.$route.query.cooperateQuantity
    },
    type() {
      return this.$route.query.type // 1 仓库  2 外协租户 3 协同租户
    }
  },
  watch: {},
  created() {
    this.queryList()
  },
  methods: {
    handleDetails(row) {
      const back = this.$route.fullPath
      // 根据orderNo 包含 LZD 跳转到流转单详情，单号包含CKD/RKD 跳转到 备件详情
      if (row.orderNo.includes('LZD')) {
        this.$perHistory.push({
          key: this.$pathKeys.CirculationDetail,
          query: { orderNo: row.orderNo, back }
        })
      } else {
        this.$perHistory.push({
          key: this.$pathKeys.StockDetail,
          query: {
            back,
            orderNo: row.orderNo
          }
        })
      }
    },
    // 切换更多搜索
    toggleShowMore() {
      this.isShowMoreSearch = !this.isShowMoreSearch
    },
    //进场请求 - 获取备件详情
    async queryList() {
      try {
        this.tableLoading = true
        const res = await warehouseApi.getEquipmentFlowRecord({
          ...this.listQuery,
          equipmentId: this.equipmentId,
          stockType: this.type != 1 ? 'CIRCULATION' : '',
          cooperateQueryFlag: this.type != 1 ? true : false
        })
        console.log(res)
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
        pageSize: 10
      }
      this.onSearch()
    }
  }
}
</script>

<style scoped lang="less">
.sparePartsDetail-title {
  padding: 20px;
  padding-top: 0;
  background-color: #fff;
  margin-bottom: 20px;
}
.el-row {
  line-height: 40px;
}
.sparePartsDetail-content {
  padding: 20px;

  background-color: #fff;
  padding: 20px;
  box-sizing: border-box;
  padding: 20px;
  overflow-y: auto;
  white-space: nowrap;
}
</style>
