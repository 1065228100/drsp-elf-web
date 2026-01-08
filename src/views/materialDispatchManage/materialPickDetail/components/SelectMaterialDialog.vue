<template>
  <el-dialog
    :title="`选择货品-待分配${assignQuantity}个`"
    :visible.sync="visible"
    width="1200px"
    custom-class="contentSettingDialog"
    :close-on-click-modal="false"
    :before-close="handleClose"
  >
    <!-- 查询表单 -->
    <el-form ref="form" :inline="true" label-width="80px">
      <el-form-item label="序列号：">
        <el-input v-model="serialNumber" placeholder="请输入序列号" clearable></el-input>
      </el-form-item>

      <el-form-item>
        <el-button type="primary" @click="onSubmit">查询</el-button>
        <el-button @click="onReset">重置</el-button>
      </el-form-item>

      <!-- <el-form-item label="扫码检索：">
        <el-input style="width: 200%" v-model="form.user" placeholder="扫码检索"></el-input>
      </el-form-item> -->
    </el-form>
    <!-- 表格 -->
    <el-table
      ref="multipleTable"
      :data="tableData"
      style="width: 100%"
      border
      @selection-change="handleSelectionChange"
      v-loading="pageLoading"
    >
      <el-table-column type="selection" width="55" label="选择" fixed="left" />
      <el-table-column type="index" label="序号" width="60" />
      <!-- <el-table-column prop="backFormCode" label="货品编号" min-width="120" :formatter="formatter" /> -->
      <el-table-column prop="groupName" label="货品类型" min-width="120" :formatter="formatter" show-overflow-tooltip />
      <el-table-column
        prop="equipmentName"
        label="货品名称"
        min-width="120"
        :formatter="formatter"
        show-overflow-tooltip
      />
      <el-table-column
        prop="modelNumber"
        label="货品型号"
        min-width="120"
        :formatter="formatter"
        show-overflow-tooltip
      />
      <el-table-column prop="brand" label="货品品牌" min-width="120" :formatter="formatter" show-overflow-tooltip />
      <el-table-column prop="unit" label="单位" min-width="80" :formatter="formatter" show-overflow-tooltip />
      <el-table-column prop="quantity" label="数量" min-width="100">
        <template slot-scope="{ row }">
          <el-input
            :disabled="row.serialFlag"
            size="small"
            @blur="onChangeCell(row, 'quantity')"
            type="number"
            v-model.trim.number="row.quantity"
          />
        </template>
      </el-table-column>
      <el-table-column prop="canUsedQuantity" label="可用数量" min-width="120" :formatter="formatter" />
      <el-table-column prop="serialFlag" label="是否有序列号" min-width="150">
        <template slot-scope="{ row }">
          {{ row.serialFlag ? '是' : '否' }}
        </template>
      </el-table-column>
      <el-table-column
        prop="serialNumber"
        label="序列号"
        min-width="200"
        :formatter="formatter"
        show-overflow-tooltip
      />
      <el-table-column
        prop="storeDate"
        label="入库日期"
        min-width="150"
        :formatter="formatterDateTime"
        show-overflow-tooltip
      />
      <el-table-column
        prop="providerName"
        label="供应商"
        min-width="150"
        :formatter="formatter"
        show-overflow-tooltip
      />
      <!-- 扩展信息分列 -->
      <el-table-column
        prop="purchaseFormCode"
        label="采购单号"
        min-width="120"
        :formatter="formatter"
        show-overflow-tooltip
      />
      <el-table-column
        prop="storeFormCode"
        label="入库单号"
        min-width="120"
        :formatter="formatter"
        show-overflow-tooltip
      />
    </el-table>

    <div slot="footer" class="dialog-footer">
      <!-- 取消 -->
      <el-button @click="handleClose">取消</el-button>
      <!-- 确认生成 -->
      <el-button type="primary" @click="handleConfirm">确认生成</el-button>
    </div>
  </el-dialog>
</template>

<script>
import { formatter, formatterDateTime } from '@/utils/util'
import Decimal from 'decimal.js'

import { getEquipmentStockDetailList } from '@/apis/settlementCenter'
export default {
  name: 'SelectMaterialDialog',
  components: {},
  props: {
    visible: {
      type: Boolean,
      default: false
    },

    selectEquipmentId: {
      type: String,
      default: ''
    },
    warehouseId: {
      type: String,
      default: ''
    },
    selectEquipmentInfos: {
      type: Array,
      default: () => []
    },
    assignQuantity: {
      type: Number,
      default: 0
    }
  },
  data() {
    return {
      formatter,
      formatterDateTime,
      tableData: [],
      serialNumber: '',
      pageLoading: false,
      multipleSelection: []
    }
  },
  computed: {},
  watch: {
    visible(val) {
      if (val) this.getList()
    }
  },
  created() {},
  methods: {
    /**
     * 设置表格选中状态
     */
    setTableSelection() {
      if (!this.$refs.multipleTable) return

      this.$refs.multipleTable.clearSelection()

      // 优化：将 selectEquipmentInfos 转换为 Set 以提高查找性能
      const selectedEquipmentIds = new Set(this.selectEquipmentInfos.map((selected) => selected.equipmentId))
      console.log(selectedEquipmentIds)
      // 找出当前分类下已选择的设备
      let selectedRows = this.tableData.filter((item) => selectedEquipmentIds.has(item.equipmentId))

      // 恢复选中状态
      selectedRows.forEach((row) => {
        this.$refs.multipleTable.toggleRowSelection(row, true)
      })
    },
    // 格式化小数位，返回格式化后的值（字符串）
    formatValue(value, decimal) {
      if (value !== undefined && value !== null && value !== '') {
        try {
          const val = new Decimal(value)
          // 截断而不是四舍五入
          const factor = new Decimal(10).pow(decimal)
          const truncated = val.mul(factor).trunc().div(factor)
          return truncated.toNumber()
        } catch (error) {
          // 处理无效数字输入的情况
          console.warn('Invalid number input:', value)
          return new Decimal(0)
        }
      }
    },
    // 三列联动计算
    onChangeCell(row, type, decimal = 0) {
      // 当前输入列格式化并更新
      // 如果 输入的数量  大于 row. canUsedQuantity  则提示 输入的数量 不能大于 库存数量
      if (row.canUsedQuantity < row.quantity) {
        this.$message.error('输入的数量不能大于库存数量')
        this.$set(row, 'quantity', row.canUsedQuantity)
      }
      if (row.serialFlag) {
        this.$set(row, type, 1)
      }
      this.$set(row, type, this.formatValue(row[type], decimal))
    },
    async getList() {
      this.pageLoading = true
      try {
        const { result } = await getEquipmentStockDetailList({
          equipmentTypeId: this.selectEquipmentId,
          warehouseId: this.warehouseId,
          serialNumber: this.serialNumber,
          canUsedQueryFlag: true
        })
        result.forEach((item) => {
          item.quantity = 1
        })
        this.tableData = result || []

        // 回显已经选中的
        this.selectEquipmentInfos.forEach((item) => {
          const index = this.tableData.findIndex((i) => i.equipmentId === item.equipmentId)
          if (index !== -1) {
            this.tableData[index].quantity = item.quantity
          }
        })
        this.$nextTick(() => {
          this.setTableSelection()
        })
      } catch (error) {
        console.log(error)
        this.$message.error(error.errMsg)
      } finally {
        this.pageLoading = false
      }
    },
    onSubmit() {
      this.getList()
    },
    onReset() {
      this.serialNumber = ''
      this.getList()
    },
    handleConfirm() {
      if (this.multipleSelection.length === 0) {
        this.$message.warning('请选择出库的货品')
        return
      }

      const validationError = this.multipleSelection.some((item) => {
        if (item.quantity <= 0) {
          this.$message.error('出库数量不能为0')
          return true
        }
        if (item.quantity > item.canUsedQuantity) {
          this.$message.error('出库数量不能大于库存数量')
          return true
        }
        return false
      })

      // 出库数量不能大于分配数量
      if (this.assignQuantity < this.multipleSelection.reduce((acc, cur) => acc + cur.quantity, 0)) {
        this.$message.error('出库数量不能大于分配数量')
        return true
      }

      if (validationError) {
        return
      }

      const equipmentInfos = this.multipleSelection.map((item) => ({
        equipmentId: item.equipmentId,
        quantity: item.quantity
      }))
      this.$emit('confirm', equipmentInfos)
      this.$emit('update:visible', false)
    },
    handleClose() {
      this.$emit('update:visible', false)
    },
    handleSelectionChange(val) {
      this.multipleSelection = val
    }
  }
}
</script>

<style scoped></style>
