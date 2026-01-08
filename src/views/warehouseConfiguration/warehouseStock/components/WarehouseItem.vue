<template>
  <div class="warehouse-item">
    <el-row :gutter="20">
      <el-col :span="8">
        <h3 class="row-1">{{ item.name }}</h3>
      </el-col>
      <el-col :span="6" :offset="2">
        <div class="flex-space-between">
          <div>
            产品种类<span class="ml16">{{ item.groupCount }}</span>
          </div>
          <div>
            备件总数<span class="ml16">{{ item.canUsedQuantity }}</span>
          </div>
        </div>
      </el-col>
      <el-col :span="2" :offset="4">
        <el-button type="text" @click="tapMore">查看更多</el-button>
      </el-col>
    </el-row>
  </div>
</template>

<script>
export default {
  name: 'WarehouseItem',
  components: {},
  props: {
    item: {
      type: Object,
      default: {}
    }
  },
  data() {
    return {}
  },
  computed: {},
  watch: {},
  created() {},
  methods: {
    // 查看更多
    tapMore() {
      let query = {
        back: '/InventoryManagement/warehouseStock',
        type: this.item.warehouseId ? (this.item.name === '在库库存' ? 1 : 2) : 3
      }

      if (this.item.warehouseId) {
        query.warehouseId = this.item.warehouseId
      }

      if (this.item.id) {
        query.cooperateTenantId = this.item.id
      }

      // 确保 this.item 存在并且有必要的属性
      if (!this.item || (!this.item.id && !this.item.warehouseId)) {
        console.error('Item or its properties are missing')
        return
      }

      try {
        this.$perHistory.push({
          key: this.$pathKeys.InventoryList,
          query
        })
      } catch (error) {
        console.error('Error pushing to history:', error)
      }
    }
  }
}
</script>

<style scoped lang="less">
.warehouse-item {
  background-color: #fff;
  padding: 10px 20px;
  border-radius: 4px;
  margin-bottom: 10px;
}
.el-row {
  line-height: 40px;
}
</style>
