<!-- 工程师货品查询 -->
<template>
  <div class="app-container main-page order-page contentSetting productList">
    <div style="display: flex">
      <product-tree @selectOrg="selectOrg" />
      <div class="right">
        <PageTitle :title="`${pageTitle}（${total}）`">
          <el-button type="primary" size="mini" @click="handleExport" v-hasPermission="'export'">导出</el-button>
        </PageTitle>
        <!-- 分割线 -->
        <el-divider></el-divider>

        <div class="flex-space-between">
          <el-form size="small" :inline="true" :model="listQuery" class="form-inline">
            <el-form-item label="">
              <el-input clearable v-model="listQuery.equipmentName" placeholder="请输入名称"></el-input>
            </el-form-item>
            <el-form-item label="">
              <el-input clearable v-model="listQuery.modelNumber" placeholder="请输入型号"></el-input>
            </el-form-item>
            <el-form-item label="" prop="providerId">
              <provider-select
                :clearable="false"
                @change="getEngineerListWithProvider"
                @getSuccess="handleProviderDataLoaded"
                :provideData="true"
                placeholder="请选择服务站"
                v-model="listQuery.providerId"
              />
            </el-form-item>
            <FormSelect
              v-model="listQuery.userIds"
              multiple
              collapseTags
              :options="engineerList"
              placeholder="请选择工程师"
            />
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
            <el-switch
              style="padding-right: 10px"
              :active-value="true"
              :inactive-value="false"
              v-model="listQuery.includeChildAll"
              @change="onSearch"
            />
          </div>
        </div>
        <!-- 表格 -->
        <el-table :data="productList" border style="width: 100%" v-loading="tableLoading">
          <el-table-column prop="groupName" label="货品类型" width="150" show-overflow-tooltip :formatter="formatter" />

          <!-- 货品名称 -->
          <el-table-column
            prop="equipmentName"
            label="货品名称"
            min-width="150"
            show-overflow-tooltip
          ></el-table-column>

          <!-- 货品型号 -->
          <el-table-column prop="modelNumber" label="货品型号" min-width="120" show-overflow-tooltip></el-table-column>

          <!-- 货品品牌 -->
          <el-table-column prop="brand" label="货品品牌" min-width="120" show-overflow-tooltip></el-table-column>

          <!-- 单位 -->
          <el-table-column prop="unit" label="单位" min-width="80" show-overflow-tooltip></el-table-column>
          <el-table-column prop="serialFlag" label="序列号" min-width="150">
            <template slot-scope="{ row }">
              {{ row.serialFlag ? '是' : '否' }}
            </template>
          </el-table-column>
          <!-- 总数量 -->
          <el-table-column
            v-if="!queryFrom"
            prop="storeQuantity"
            label="总数量"
            min-width="100"
            show-overflow-tooltip
            :formatter="formatter"
          ></el-table-column>

          <!-- 持有数 -->
          <el-table-column
            prop="canUsedQuantity"
            label="持有数"
            min-width="100"
            show-overflow-tooltip
            :formatter="formatter"
          ></el-table-column>

          <!-- 已使用数 -->
          <el-table-column
            v-if="queryFrom != 'engineerHeldMaterial'"
            prop="useQuantity"
            label="已使用数"
            min-width="100"
            show-overflow-tooltip
            :formatter="formatter"
          ></el-table-column>
          <!-- 待结算 -->
          <el-table-column
            v-if="queryFrom != 'engineerHeldMaterial'"
            prop="readySettledQuantity"
            label="待结算"
            min-width="100"
            show-overflow-tooltip
            :formatter="formatter"
          ></el-table-column>
          <!-- 已结算 -->
          <el-table-column
            v-if="queryFrom != 'engineerHeldMaterial'"
            prop="settledQuantity"
            label="已结算"
            min-width="100"
            show-overflow-tooltip
            :formatter="formatter"
          ></el-table-column>
          <!-- 持有人 -->
          <el-table-column
            prop="userName"
            label="持有人"
            min-width="120"
            show-overflow-tooltip
            :formatter="formatter"
          ></el-table-column>

          <!-- 服务站机构 -->
          <el-table-column
            prop="userProviderName"
            label="服务站机构"
            min-width="140"
            show-overflow-tooltip
            :formatter="formatter"
          ></el-table-column>

          <el-table-column label="操作" width="100" fixed="right">
            <template slot-scope="scope">
              <MenuAction :scope="scope" :menu="menuList" @details="handleDetails(scope.row)" />
            </template>
          </el-table-column>
        </el-table>

        <pagination
          :total="total"
          :pageNo.sync="listQuery.pageNo"
          :pageSize.sync="listQuery.pageSize"
          @pageChange="queryList"
          padding="20px 20px 0 20px"
        />
      </div>
      <FilterDrawer :visible.sync="isShowMoreSearch" @confirm="onSearch" @reset="onReset">
        <el-form style="width: 80%" size="small" :model="listQuery" ref="productForm" :label-width="formLabelWidth">
          <el-form-item label="名称：" prop="equipmentName">
            <el-input clearable v-model="listQuery.equipmentName" placeholder="请输入名称"></el-input>
          </el-form-item>

          <el-form-item label="型号：" prop="modelNumber">
            <el-input clearable v-model="listQuery.modelNumber" placeholder="请输入型号"></el-input>
          </el-form-item>

          <el-form-item label="品牌：" prop="brand">
            <el-input clearable v-model="listQuery.brand" placeholder="请输入品牌"></el-input>
          </el-form-item>

          <el-form-item label="服务站：" prop="providerId">
            <provider-select
              :clearable="false"
              @getSuccess="handleProviderDataLoaded"
              @change="getEngineerListWithProvider"
              :provideData="true"
              placeholder="请选择服务站"
              v-model="listQuery.providerId"
            />
          </el-form-item>
          <FormSelect
            title="工程师"
            v-model="listQuery.userIds"
            multiple
            collapseTags
            :options="engineerList"
            placeholder="请选择工程师"
          />
        </el-form>
      </FilterDrawer>
    </div>
  </div>
</template>

<script>
import downLoadFile from '@/utils/downLoadFile'
import FilterDrawer from '@/components/FilterDrawer/FilterDrawer.vue'
import AdvancedFilter from '@/components/AdvancedFilter/AdvancedFilter.vue'
import Pagination from '@/components/pagination/contentSettingStyle'
import ApiCustomer from '@/apis/customer'
import { FormSelect } from '@/components/form'

// import { tableRules } from './components/formdes'
// import ElfTable from '@/components/elfTable'
import PageTitle from '@/components/pageTitle'
import ProductTree from '@/views/system/productList/components/ProductTree.vue'
import MenuAction from '@/components/menuAction'
import { formatter, formatterDateTime } from '@/utils/util'
import ProviderSelect from '@/components/providerSelect/index.vue'

import { getEquipmentStockPage, warehouseList } from '@/apis/settlementCenter'
export default {
  name: 'engineerEquipmentStats',
  props: {
    queryFrom: {
      type: String,
      default: ''
    }
  },
  components: {
    FormSelect,
    ProductTree,
    PageTitle,
    MenuAction,
    // ElfTable,
    Pagination,
    AdvancedFilter,
    FilterDrawer,
    ProviderSelect
    // EditDialog
    // ProductDialog,
    // UploadProductDialog
  },
  data() {
    return {
      formatter,
      formatterDateTime,
      isShowMoreSearch: false,
      total: 0,
      //   tableRules,
      tableLoading: false,
      dialogVisible: false,
      selectedProduct: null,
      formLabelWidth: '120px',
      warehouseOptions: [], // 仓库列表
      listQuery: {
        pageNo: 1,
        pageSize: 10,
        equipmentName: '',
        modelNumber: '',
        includeChildAll: false
      },
      productList: [],
      menuList: [{ label: '详情', elIcon: 'info', eventName: 'details' }],
      groupId: '',
      engineerList: []
    }
  },
  created() {
    this.queryList()
    this.getWarehouseList()
    this.getEngineerListWithProvider()
  },
  computed: {
    pageTitle() {
      switch (this.queryFrom) {
        case 'engineerUsedMaterial':
          return '工程师使用货品'
        case 'engineerHeldMaterial':
          return '工程师持有货品'
        default:
          return '工程师货品查询'
      }
    }
  },
  methods: {
    //1.5进场请求 - 查询工程师
    async getEngineerListWithProvider() {
      this.listQuery = { ...this.listQuery, userIds: [] }
      const { result } = await ApiCustomer.engineerListWithProvider({
        providerId: this.listQuery.providerId,
        includeChildAll: this.listQuery.includeChildAll
      })
      this.engineerList = result
      this.engineerList.forEach((v) => {
        v.label = v.name
        v.key = v.userNo
      })
    },
    // 获取仓库列表
    async getWarehouseList() {
      try {
        const { result } = await warehouseList({})
        this.warehouseOptions = result || []
      } catch (error) {
        error.errMsg && this.$message.error(error.errMsg)
      }
    },
    //
    selectOrg(data) {
      if (data.groupId === '全部设备类型') {
        this.listQuery.groupId = ''
      } else {
        this.listQuery.groupId = data.groupId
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
        if (!this.listQuery.providerId) {
          return
        }
        this.tableLoading = true
        const res = await getEquipmentStockPage({
          ...this.listQuery,
          canUsedQueryFlag: this.queryFrom === 'engineerUsedMaterial',
          usedQueryFlag: this.queryFrom === 'engineerUsedMaterial',
          engineerQueryFlag: true
        })

        this.productList = res.result || []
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
        providerId: this.listQuery.providerId,
        groupId: this.listQuery.groupId,
        includeChildAll: false
      }
      this.onSearch()
    },

    // 详情
    handleDetails(row) {
      this.$router.push({
        path: '/engineerInventoryManage/heldMaterialDetail',
        query: {
          equipmentName: row.equipmentName || '',
          providerId: this.listQuery.providerId || '',
          queryFrom: this.queryFrom || ''
        }
      })
    },
    // 处理站点数据加载完成，自动选择第一个节点
    handleProviderDataLoaded(data) {
      if (data && data.length > 0 && !this.listQuery.providerId) {
        const firstNode = data[0]
        if (firstNode && firstNode.id) {
          this.listQuery.providerId = firstNode.id
          // 自动触发查询
          this.getEngineerListWithProvider()
          this.onSearch()
        }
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
