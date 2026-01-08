<template>
  <el-card class="WarehouseCard" shadow="hover">
    <el-row :gutter="20">
      <el-col :span="10">
        <h3 class="row-1">仓库：{{ item.name }}</h3>
      </el-col>
      <el-col :span="6" :offset="8">
        <div class="flex-space-between">
          <div>
            产品种类<span class="ml16">{{ item.groupCount }}</span>
          </div>
          <div>
            备件总数<span class="ml16">{{ item.storeQuantity }}</span>
          </div>
        </div>
      </el-col>
    </el-row>
    <!-- 分割线 -->
    <el-divider />
    <warehouse-item
      style="padding: 0"
      v-for="ele in item.stockOverviews"
      :key="ele.id"
      :item="{ ...ele, warehouseId: item.id }"
    />
  </el-card>
</template>

<script>
import WarehouseItem from './WarehouseItem.vue'
export default {
  name: 'WarehouseCard',
  components: { WarehouseItem },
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
  methods: {}
}
</script>

<style scoped lang="less">
.WarehouseCard {
  margin-bottom: 10px;
}
.el-row {
  margin-bottom: 10px;
  line-height: 40px;
}
.el-divider--horizontal {
  margin: 10px 0;
}
</style>
