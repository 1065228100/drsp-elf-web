<template>
  <div class="app-container contentSetting" v-loading="pageLoading">
    <!-- 抬头标题 -->
    <el-page-header title="" content="持有货品详情列表" @back="goBack" />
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
      <el-table-column prop="groupName" label="货品类型" min-width="120" show-overflow-tooltip :formatter="formatter" />

      <!-- *货品名称 -->
      <el-table-column
        prop="equipmentName"
        label="货品名称"
        min-width="150"
        show-overflow-tooltip
        :formatter="formatter"
      />

      <!-- 货品型号 -->
      <el-table-column
        prop="modelNumber"
        label="货品型号"
        min-width="120"
        show-overflow-tooltip
        :formatter="formatter"
      />

      <!-- 货品品牌 -->
      <el-table-column prop="brand" label="货品品牌" min-width="120" show-overflow-tooltip :formatter="formatter" />

      <!-- 单位 -->
      <el-table-column prop="unit" label="单位" min-width="80" show-overflow-tooltip :formatter="formatter" />

      <!-- 序列号 -->
      <el-table-column prop="serialFlag" label="序列号" min-width="150">
        <template slot-scope="{ row }">
          {{ row.serialFlag ? '是' : '否' }}
        </template>
      </el-table-column>

      <!-- 数量 -->
      <el-table-column prop="storeQuantity" label="数量" min-width="100" show-overflow-tooltip :formatter="formatter" />

      <!-- 使用人 -->
      <el-table-column prop="userName" label="持有人" min-width="120" show-overflow-tooltip :formatter="formatter" />

      <!-- 服务站机构 -->
      <el-table-column
        prop="userProviderName"
        label="服务站机构"
        min-width="140"
        show-overflow-tooltip
        :formatter="formatter"
      />

      <!-- 退货单号 -->
      <el-table-column
        prop="backFormCode"
        label="退货单号"
        min-width="120"
        show-overflow-tooltip
        :formatter="formatter"
      />
      <!-- 入库单号 -->
      <el-table-column
        prop="storeFormCode"
        label="入库单号"
        min-width="120"
        show-overflow-tooltip
        :formatter="formatter"
      />

      <!-- 采购单号	 -->
      <el-table-column
        prop="purchaseFormCode"
        label="采购单号"
        min-width="120"
        show-overflow-tooltip
        :formatter="formatter"
      />

      <!-- 领料单号 -->
      <el-table-column
        prop="takeFormCode"
        label="领料单号"
        min-width="120"
        show-overflow-tooltip
        :formatter="formatter"
      />

      <!-- 出库日期 -->
      <el-table-column
        prop="createTime"
        label="出库日期"
        min-width="140"
        show-overflow-tooltip
        :formatter="formatterDateTime"
      />

      <!-- 工单号 -->
      <el-table-column
        prop="contractCode"
        label="工单号"
        min-width="120"
        show-overflow-tooltip
        :formatter="formatter"
      />

      <!-- 安装日期 -->
      <el-table-column label="安装日期" min-width="120" show-overflow-tooltip :formatter="formatterDateTime" />

      <!-- 结算日期 -->
      <el-table-column label="结算日期" min-width="120" show-overflow-tooltip :formatter="formatterDateTime" />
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
  name: 'heldMaterialDetail',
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
