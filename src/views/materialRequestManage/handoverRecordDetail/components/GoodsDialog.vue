<template>
  <el-dialog
    title="查看货品"
    custom-class="contentSettingDialog"
    :visible.sync="dialogVisible"
    width="1000px"
    :before-close="handleClose"
  >
    <el-table class="mt20 mb20" :data="tableData" v-loading="pageLoading" style="width: 100%" border>
      <el-table-column type="index" label="序号" width="100" />

      <el-table-column prop="groupName" label="货品类型" min-width="120" :formatter="formatter" />
      <el-table-column prop="equipmentName" label="货品名称" min-width="120" :formatter="formatter" />
      <el-table-column prop="modelNumber" label="货品型号" min-width="120" :formatter="formatter" />
      <el-table-column prop="brand" label="货品品牌" min-width="120" :formatter="formatter" />
      <el-table-column prop="unit" label="单位" min-width="80" :formatter="formatter" />
      <el-table-column prop="purchaseUnitPrice" label="单价" min-width="100" :formatter="formatter" />
      <el-table-column prop="quantity" label="数量" min-width="100" :formatter="formatter" />
      <el-table-column
        prop="serialNumber"
        label="序列号"
        min-width="180"
        :formatter="formatter"
        show-overflow-tooltip
      />
      <el-table-column prop="storeDate" label="入库日期" min-width="180" :formatter="formatterDateTime" />

      <!-- 扩展信息分列 -->
    </el-table>
    <div slot="footer" class="dialog-footer">
      <el-button size="small" @click="handleClose">关闭</el-button>
    </div>
  </el-dialog>
</template>

<script>
import { getEquipmentStockDetailList } from '@/apis/settlementCenter'
import { formatter, formatterDateTime } from '@/utils/util'

export default {
  name: '',
  components: {},
  props: {
    dialogVisible: {
      default: false,
      type: Boolean
    },
    equipmentTypeId: {
      default: '',
      type: String
    },
    warehouseId: {
      default: '',
      type: String
    },
    warehouseEquipmentId: {
      default: '',
      type: String
    },
    orderNo: {
      default: '',
      type: String
    },
    tableData: {
      default: () => []
    }
  },
  data() {
    return {
      formatter,
      formatterDateTime,
      // tableData: [],
      total: 0,

      pageLoading: false
    }
  },
  computed: {},
  watch: {
    dialogVisible(val) {
      if (val) {
        // this.getEquipmentStockDetailList()
      }
    }
  },
  created() {},
  methods: {
    // async getEquipmentStockDetailList() {
    //   try {
    //     this.pageLoading = true
    //     const { result } = await getEquipmentStockDetailList({
    //       equipmentTypeId: this.equipmentTypeId,
    //       warehouseId: this.warehouseId,
    //       warehouseEquipmentId: this.warehouseEquipmentId,
    //       orderNo: this.orderNo
    //     })
    //     this.tableData = result || []
    //   } catch (error) {
    //     error.errMsg && this.$message.error(error.errMsg)
    //   } finally {
    //     this.pageLoading = false
    //   }
    // },
    handleClose() {
      this.$emit('update:dialogVisible', false)
    }
  }
}
</script>

<style scoped></style>
