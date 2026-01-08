<template>
  <div class="app-container contentSetting" v-loading="pageLoading">
    <!-- 抬头标题 -->
    <el-page-header title="" content="使用货品详情列表" @back="goBack" />
    <el-divider></el-divider>
    <div class="flex-space-between mb14">
      <div class="flex-start">
        <h3 style="mr20">{{ equipmentName || '' }}</h3>
      </div>
      <div>
        <!-- <el-button type="primary">导出 </el-button> -->
      </div>
    </div>

    <el-table :data="tableData" style="width: 100%" border>
      <!-- 货品类型 -->
      <el-table-column prop="groupName" label="货品类型" min-width="120" show-overflow-tooltip></el-table-column>

      <!-- *货品名称 -->
      <el-table-column prop="equipmentName" label="货品名称" min-width="150" show-overflow-tooltip></el-table-column>

      <!-- 货品型号 -->
      <el-table-column prop="modelNumber" label="货品型号" min-width="120" show-overflow-tooltip></el-table-column>

      <!-- 货品品牌 -->
      <el-table-column prop="brand" label="货品品牌" min-width="120" show-overflow-tooltip></el-table-column>

      <!-- 单位 -->
      <el-table-column prop="unit" label="单位" min-width="80" show-overflow-tooltip></el-table-column>

      <!-- 序列号 -->
      <el-table-column prop="serialFlag" label="是否有序列号" min-width="120" show-overflow-tooltip>
        <template slot-scope="{ row }">
          {{ row.serialFlag ? '是' : '否' }}
        </template>
      </el-table-column>
      <el-table-column
        prop="serialNumber"
        label="序列号"
        min-width="200"
        show-overflow-tooltip
        :formatter="formatter"
      ></el-table-column>
      <!-- 数量 -->
      <el-table-column
        prop="storeQuantity"
        label="数量"
        min-width="100"
        show-overflow-tooltip
        :formatter="formatter"
      ></el-table-column>

      <!-- 所在仓库 -->
      <el-table-column
        prop="warehouseName"
        label="所在仓库"
        min-width="120"
        show-overflow-tooltip
        :formatter="formatter"
      ></el-table-column>

      <!-- 机构 -->
      <el-table-column
        prop="userProviderName"
        label="机构"
        min-width="120"
        show-overflow-tooltip
        :formatter="formatter"
      ></el-table-column>

      <!-- 供应商 -->
      <el-table-column
        prop="providerName"
        label="供应商"
        min-width="120"
        show-overflow-tooltip
        :formatter="formatter"
      ></el-table-column>

      <!-- 采购成本(元) -->
      <el-table-column
        label="采购成本(元)"
        v-if="$hasPermission('view')"
        min-width="120"
        show-overflow-tooltip
        :formatter="formatter"
      >
      </el-table-column>

      <!-- 采购单编号 -->
      <el-table-column
        prop="purchaseFormCode"
        label="采购单编号"
        min-width="120"
        show-overflow-tooltip
        :formatter="formatter"
      ></el-table-column>

      <!-- 采购时间 -->
      <el-table-column
        prop="createTime"
        label="采购时间"
        min-width="200"
        show-overflow-tooltip
        :formatter="formatterDateTime"
      ></el-table-column>

      <!-- 采入库单编号 -->
      <el-table-column
        prop="storeFormCode"
        label="入库单编号"
        min-width="140"
        show-overflow-tooltip
        :formatter="formatter"
      ></el-table-column>

      <!-- 采入库时间 -->
      <el-table-column
        prop="storeDate"
        label="入库时间"
        min-width="200"
        show-overflow-tooltip
        :formatter="formatterDateTime"
      ></el-table-column>
    </el-table>
    <pagination
      :total="total"
      :pageNo.sync="listQuery.pageNo"
      :pageSize.sync="listQuery.pageSize"
      @pageChange="queryList"
    />
  </div>
</template>

<script>
import { formatter, formatterDateTime } from '@/utils/util'
import Pagination from '@/components/pagination/contentSettingStyle'
import { getEquipmentStockDetailPage } from '@/apis/settlementCenter'
export default {
  name: 'materialDetailList',
  components: { Pagination },
  props: {},
  data() {
    return {
      formatter,
      formatterDateTime,
      tableData: [],
      total: 0,
      listQuery: {
        pageNo: 1,
        pageSize: 10
      },
      pageLoading: false
    }
  },
  computed: {
    equipmentName() {
      return this.$route.query.equipmentName || ''
    },
    warehouseEquipmentId() {
      return this.$route.query.warehouseEquipmentId || ''
    },
    warehouseId() {
      return this.$route.query.warehouseId || ''
    },
    equipmentTypeId() {
      return this.$route.query.equipmentTypeId || ''
    },
    providerId() {
      return this.$route.query.providerId || ''
    }
  },
  watch: {},
  created() {
    this.queryList()
  },
  methods: {
    async queryList() {
      try {
        this.pageLoading = true
        const { result, total } = await getEquipmentStockDetailPage({
          equipmentName: this.equipmentName,
          warehouseEquipmentId: this.warehouseEquipmentId,
          equipmentTypeId: this.equipmentTypeId,
          warehouseId: this.warehouseId,
          providerId: this.providerId,
          pageNo: this.listQuery.pageNo,
          pageSize: this.listQuery.pageSize
        })
        this.tableData = result || []
        this.total = total
      } catch (error) {
        console.log(error)
        error.errMsg && this.$message.error(error.errMsg)
      } finally {
        this.pageLoading = false
      }
    },
    goBack() {
      this.$router.go(-1)
    }
  }
}
</script>

<style scoped>
.app-container {
  box-sizing: border-box;
  padding: 20px;
  background-color: #fff;
  border-radius: 20px;
  height: auto !important;
}
</style>
