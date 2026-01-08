<!-- 库存管理-仓库库存 -->
<template>
  <div>
    <warehouse-title title="仓库库存" />
    <template v-if="warehouseStockStats.length">
      <warehouse-card v-for="item in warehouseStockStats" :key="item.id" :item="item" />
    </template>
    <el-empty class="empty-box" description="暂无仓库" v-else></el-empty>

    <warehouse-title title="协同库存" />
    <template v-if="cooperateWarehouseStockStats.length">
      <warehouse-item v-for="item in cooperateWarehouseStockStats" :key="item.id" :item="item" />
    </template>
    <el-empty class="empty-box" description="暂无仓库" v-else></el-empty>
  </div>
</template>

<script>
import ApiSystem from '@/apis/system'

import WarehouseCard from './components/WarehouseCard.vue'
import WarehouseItem from './components/WarehouseItem.vue'
import WarehouseTitle from './components/WarehouseTitle.vue'
export default {
  name: 'warehouseStock',
  components: { WarehouseCard, WarehouseTitle, WarehouseItem },
  props: {},
  data() {
    return {
      warehouseStockStats: [], // 仓库库存统计
      cooperateWarehouseStockStats: [] // 协同库存统计
    }
  },
  computed: {},
  watch: {},
  created() {
    this.getStockOverview()
  },
  methods: {
    async getStockOverview() {
      try {
        const { cooperateWarehouseStockStats, warehouseStockStats } = await ApiSystem.warehouseStockOverviewAPI()
        this.cooperateWarehouseStockStats = cooperateWarehouseStockStats || []
        this.warehouseStockStats = warehouseStockStats || []
      } catch (error) {
        error.errMsg && this.$message.error(error.errMsg)
      }
    }
  }
}
</script>

<style scoped lang="less">
.empty-box {
  background-color: #fff;
}
</style>
