<!-- 仓库内容 -->
<template>
  <div class="inventory-content">
    <template v-if="type == 1">
      <div class="row-1 inventory-title">
        已选仓库：
        <span class="inventory-name">{{ stockDetail.warehouseName || '--' }}</span>
      </div>
      <el-divider direction="vertical"></el-divider>
      <el-descriptions :column="2">
        <el-descriptions-item label="产品种类">{{ warehouseOverview.groupCount || '--' }}</el-descriptions-item>
        <el-descriptions-item label="总库存数">{{ warehouseOverview.storeQuantity || '--' }}</el-descriptions-item>
        <el-descriptions-item label="在库 | 外协"
          >{{ warehouseOverview.canUsedQuantity }} |
          {{ warehouseOverview.cooperateQuantity || '--' }}</el-descriptions-item
        >
      </el-descriptions>

      <el-divider direction="vertical"></el-divider>
      <el-descriptions :column="2">
        <el-descriptions-item label="仓库管理角色">{{ stockDetail.roleName || '--' }}</el-descriptions-item>
        <el-descriptions-item label="仓库人员">{{ stockDetail.contact || '--' }}</el-descriptions-item>
        <el-descriptions-item label="收货地址">{{ stockDetail.contactAddress || '--' }}</el-descriptions-item>
      </el-descriptions>
    </template>
    <template v-if="type == 2">
      <div class="row-1 inventory-title">
        已选外协租户：
        <span class="inventory-name">{{ stockDetail.tenantName || '--' }}</span>
      </div>
      <el-divider direction="vertical"></el-divider>
      <el-descriptions :column="1">
        <el-descriptions-item label="产品种类">{{ warehouseOverview.groupCount || '--' }}</el-descriptions-item>
        <el-descriptions-item label="库存">{{ warehouseOverview.storeQuantity || '--' }}</el-descriptions-item>
      </el-descriptions>

      <el-divider direction="vertical"></el-divider>
      <el-descriptions :column="1">
        <el-descriptions-item label="服务商名称">{{ stockDetail.tenantName || '--' }}</el-descriptions-item>
        <el-descriptions-item label="服务站负责人">{{ stockDetail.contact || '--' }}</el-descriptions-item>
      </el-descriptions>
    </template>
    <template v-if="type == 3">
      <div class="row-1 inventory-title">
        已选协同租户：
        <span class="inventory-name">{{ stockDetail.tenantName || '--' }}</span>
      </div>
      <el-divider direction="vertical"></el-divider>
      <el-descriptions :column="1">
        <el-descriptions-item label="产品种类">{{ warehouseOverview.groupCount || '--' }}</el-descriptions-item>
        <el-descriptions-item label="库存">{{ warehouseOverview.storeQuantity || '--' }}</el-descriptions-item>
      </el-descriptions>

      <el-divider direction="vertical"></el-divider>
      <el-descriptions :column="1">
        <el-descriptions-item label="客户商名称">{{ userInfo.orgName || '--' }}</el-descriptions-item>
        <el-descriptions-item label="机构网点">{{ userInfo.tenantName || '--' }}</el-descriptions-item>
      </el-descriptions>
    </template>
  </div>
</template>

<script>
import ApiSystem from '@/apis/system'

export default {
  name: 'InventoryContent',
  components: {},
  props: {},
  data() {
    return {
      stockDetail: {}
    }
  },
  computed: {
    warehouseId() {
      return this.$route.query.warehouseId
    },
    type() {
      // 1 仓库  2 外协租户 3 协同租户
      return this.$route.query.type || '--'
    },
    warehouseOverview() {
      return this.stockDetail.warehouseOverview || {}
    },
    cooperateTenantId() {
      return this.$route.query.cooperateTenantId
    },
    userInfo() {
      return JSON.parse(localStorage.getItem('userInfo'))
    }
  },
  watch: {},
  created() {
    this.getWarehouseStockDetail()
  },
  methods: {
    // warehouseStockDetailAPI
    async getWarehouseStockDetail() {
      try {
        let stockDetail
        if (this.type == 1) {
          stockDetail = await ApiSystem.warehouseStockDetailAPI({ warehouseId: this.warehouseId })
        } else {
          stockDetail = await ApiSystem.warehouseCooperate_stockDetailAPI({
            warehouseId: this.warehouseId,
            cooperateTenantId: this.cooperateTenantId
          })
        }
        this.stockDetail = stockDetail
      } catch (error) {
        console.log(error)
        error.errMsg && this.$message.error(error.errMsg)
      }
    }
  }
}
</script>

<style scoped lang="less">
.inventory-content {
  padding: 20px;
  padding-top: 0;
  display: flex;
  align-items: center;
  //   每行三列
  .inventory-title {
    margin-right: auto;
  }
  .inventory-name {
    color: #1890ff;
    font-size: 28px;
    font-weight: 700;
  }
  /deep/.el-divider--vertical {
    height: 4em;
    margin-right: 20px;
  }
  /deep/.el-descriptions {
    width: 30%;
  }
}
</style>
