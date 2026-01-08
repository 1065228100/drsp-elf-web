<!--  总计表格（元）  -->
<template>
  <div class="bills-data-table">
    <h3 class="title">总计(元)</h3>
    <el-table
      :header-cell-style="{
        backgroundColor: !isPreview ? '#f3f8ff!important' : '#ffff!important'
      }"
      ref="singleTable"
      :data="tableData"
      highlight-current-row
      :cell-class-name="tableCellClassName"
      style="width: 100%"
      border
    >
      <el-table-column label="序号" type="index" width="70" fixed="left" />
      <el-table-column property="name" min-width="150" fixed="left" label="名称" :formatter="formatter" />
      <el-table-column property="amount" min-width="120">
        <template slot="header" slot-scope="scope">
          <span v-if="!isPreview" class="star">*</span>
          <span>金额</span>
        </template>
        <template slot-scope="{ row }">
          <el-input
            v-if="['discount'].includes(row.feeType) && !isLook"
            type="number"
            class="total-orange"
            v-model="row.amount"
            clearable
            placeholder="请输入优惠金额"
            @change="onChangeAmount(row)"
          />
          <div v-else class="amount">{{ [undefined, null, ''].includes(row.amount) ? '-' : row.amount }}</div>
        </template>
      </el-table-column>

      <el-table-column property="memo" label="备注说明" min-width="200" :formatter="formatter" v-if="!isTemplate">
        <template slot-scope="{ row, column }">
          <div v-if="isLook || !isShowInputMemo" class="body">{{ row.memo || '-' }}</div>
          <template v-else>
            <el-input
              v-if="!getIsModify(row, column)"
              clearable
              v-model.number="row.memo"
              placeholder="请输入备注说明"
            />

            <el-tooltip
              v-else
              effect="light"
              :content="getRawData(row, column)"
              placement="top-end"
              popper-class="tooltip"
            >
              <el-input clearable v-model="row.memo" placeholder="请输入备注说明" />
            </el-tooltip>
          </template>
        </template>
      </el-table-column>

      <el-table-column v-if="!isPreview" label="操作" min-width="100" fixed="right">
        <template slot-scope="{ row }">
          <!--    只有优惠金额可以删除    -->
          <el-button v-if="['discount'].includes(row.feeType) && !isLook" type="text" @click="onDelete(row)"
            >删除</el-button
          >
          <div v-else>-</div>
        </template>
      </el-table-column>
    </el-table>
  </div>
</template>

<script>
import { formatter } from '@/utils/util'
import Decimal from 'decimal.js'
import { isZero } from '@/utils/num'

export default {
  name: 'BillsDataTable',
  props: {
    isTemplate: {
      type: Boolean,
      default: false
    },
    isPreview: {
      type: Boolean,
      default: false
    },
    data: {
      type: Array
    },
    isLook: {
      type: Boolean
    },
    maintenanceFeesData: {},
    // 一设备器材部分
    equipmentData: {},
    // 二、安装调试费部分
    installationDebuggingFees: {},
    // 三、人工费及其他部分
    laborCostsOtherExpensesData: {},
    // 四、税费部分
    taxFeeData: {},
    isShowToolTip: {
      type: Boolean
    },
    isShowInputMemo: {
      type: Boolean
    },
    isShowZeroRed: {
      default: true
    }
  },
  watch: {
    // 监听 二、安装调试费部分
    equipmentData: {
      handler(data) {
        this.calcTotal(data, 'equipment')
      },
      deep: true
    },
    // 监听 二、安装调试费部分
    installationDebuggingFees: {
      handler(data) {
        this.calcTotal(data, 'installation')
      },
      deep: true
    },
    // 监听 三、人工费及其他部分 计算总价
    laborCostsOtherExpensesData: {
      handler(data) {
        this.calcTotal(data, 'labor_cost')
      },
      deep: true
    },
    maintenanceFeesData: {
      handler(data) {
        this.calcTotal(data, 'maintenance')
      },
      deep: true
    },
    // 监听 三、人工费及其他部分 计算总价
    taxFeeData: {
      handler(data) {
        this.calcTotal(data, 'tax')
      },
      deep: true
    },
    tableData: {
      handler(data) {
        this.onChangeAmount()
      },
      deep: true
    }
  },
  data() {
    return {}
  },
  computed: {
    // 表格数据
    tableData: {
      get() {
        return this.data
      },
      set(value) {
        return this.$emit('update:data', value)
      }
    }
  },
  methods: {
    /**
     * 获取是否修改 控制是否显示isShowToolTip
     */
    getIsModify(row, column) {
      if (!this.isShowToolTip) {
        return false
      }
      const field = column.property
      const rawData = row.original
      if (!rawData) {
        return false
      }
      return rawData[field] !== row[field]
    },
    /**
     * 获取原始值
     */
    getRawData(row, column) {
      const field = column.property
      const rawData = row.original || {}
      return [null, undefined, ''].includes(rawData[field]) ? '' : `${rawData[field]}`
    },
    formatter,
    /**
     * 删除
     * @returns {Promise<void>}
     */
    async onDelete() {
      await this.$esConfirm({
        content: `确定删除优惠金额？`
      })
      this.tableData = this.tableData.filter((item) => !['discount'].includes(item.feeType))
    },
    /**
     * 计算总金额
     */
    calcTotal(data, field) {
      const total = data.reduce((pre, next) => {
        if (['', null, undefined].includes(next.totalPrice)) {
          return pre
        }

        // 一、设备器材部分特殊处理 只计算结算的 不结算的不计算
        if (field === 'equipment') {
          // 结算+
          if (`${next.settled}` === '1') {
            return pre + new Decimal(next.totalPrice).toNumber()
          }
          // 不结算+
          return pre
        }
        // 除了第一部分其他没有结算的
        return pre + new Decimal(next.totalPrice).toNumber()
      }, 0)
      this.tableData.forEach((item) => {
        if (item.feeType === field) {
          this.$set(item, 'amount', new Decimal(total).toFixed(2))
        }
      })
      this.onChangeAmount()
    },
    /**
     * 表格设置类
     * @param column
     * @param row
     * @returns {string}
     */
    tableCellClassName({ column, row }) {
      const isInclude = ['amount', 'memo'].includes(column.property)
      if (isInclude) {
        if (this.isShowZeroRed) {
          if (isZero(row.amount) && 'memo' === column.property && !row.memo && row.feeType !== 'discount') {
            return 'cell-parent-container red'
          }
        }

        // 判断是否修改过原始值
        if (this.getIsModify(row, column)) {
          return 'cell-parent-container orange'
        }

        return 'cell-parent-container'
      }

      // 不包括
      if (this.isShowZeroRed) {
        if (isZero(row.amount) && 'memo' === column.property && !row.memo) {
          return 'red'
        }
      }

      // 判断是否修改过原始值
      if (this.getIsModify(row, column)) {
        return 'orange'
      }

      // 判断是否修改过原始值
      if (this.getIsModify(row, column)) {
        return 'orange'
      }
    },
    /**
     * 点击修改优惠金额 计算总计
     */
    onChangeAmount(row) {
      if (row) {
        this.$set(row, 'amount', new Decimal(row.amount).toFixed(2))
      }
      // 合计
      let total = 0
      // 总计
      const finalTotal = this.tableData.reduce((pre, next) => {
        if ([undefined, '', null].includes(next.amount)) {
          return pre
        }
        // 优惠金额减
        if (next.feeType === 'discount') {
          return pre - new Decimal(next.amount).toNumber()
        }
        // 合计 总计不再+计算
        if (['final_total', 'total'].includes(next.feeType)) {
          return pre
        }
        total += new Decimal(next.amount).toNumber()
        return pre + new Decimal(next.amount).toNumber()
      }, 0)
      this.tableData.forEach((item) => {
        // 总计
        if (item.feeType === 'final_total') {
          this.$set(item, 'amount', new Decimal(finalTotal).toFixed(2))
        }
        // 合计
        if (item.feeType === 'total') {
          this.$set(item, 'amount', new Decimal(total).toFixed(2))
        }
      })
    }
  }
}
</script>

<style scoped lang="scss">
.bills-data-table {
  @import 'common';
  .title {
    background-color: #f3f8ff;
    padding: 6px 12px;
    border: 1px solid #ebebeb;
    font-size: 14px;
    .close {
      font-size: 18px;
      cursor: pointer;
    }
  }
  .amount {
    height: 100%;
    display: flex;
    align-items: center;
    justify-content: center;
    color: #fd7218;
  }
  /deep/ .orange input {
    color: #fd7218;
  }
  /deep/ .total-orange .el-input__inner {
    color: #fd7218 !important;
  }
}
</style>

<!-- 自定义表格相关样式  -->
<style lang="scss">
.bills-data-table {
  .el-select,
  .el-textarea,
  .el-input-number,
  .el-input,
  .el-input__inner,
  .el-textarea__inner,
  .el-input__wrapper,
  .el-input__suffix {
    height: 100%;
    border-radius: 0;
  }
  /* 隐藏滚动条 */
  .cell-parent-container ::-webkit-scrollbar {
    display: none;
  }
  .cell-parent-container .cell {
    width: 100%;
    height: 100%;
    inset: 0;
    padding: 0 !important;
  }
  .cell-parent-container {
    vertical-align: top;
  }
  .body {
    padding-left: 20px;
    height: 100%;
    display: flex;
    align-items: center;
  }
  .red {
    border: 1px solid red !important;
  }
  .orange {
    border: 1px solid orange !important;
  }
}
</style>
<style lang="scss">
.tooltip {
  border: 1px solid orange !important;
  color: orange;
}

// 修改外边线的样式
.tooltip[x-placement^='bottom'] .popper__arrow {
  border-bottom-color: orange !important;
}
// 修改内三角的样式
.tooltip[x-placement^='bottom'] .popper__arrow:after {
  border-bottom-color: orange !important;
  background: #fff !important;
}

// 修改tooltip 从顶部弹出时 箭头的样式
.tooltip[x-placement^='top'] .popper__arrow {
  border-top-color: orange !important;
}

.tooltip[x-placement^='top'] .popper__arrow:after {
  border-top-color: orange !important;
}
</style>
