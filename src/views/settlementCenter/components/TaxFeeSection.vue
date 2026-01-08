<!--   安装调试费部分  -->
<template>
  <div class="tax-fee-section" v-if="!isDelete">
    <h3 class="title flex-space-between">
      <span>{{ no }}、税费部分</span>
      <span v-if="!isLook" class="flex-space-between">
        <span class="right-text">
          <span v-if="!isPreview" class="star">*</span>
          <span>请选择计税方式：</span>
          <div v-if="isPreview">{{ taxType === 1 ? '统一计税' : taxType === 2 ? '分项计税' : '--' }}</div>
          <el-radio-group v-else v-model="taxType" :disabled="isLook" @change="onChangeType">
            <el-radio class="radio" :label="1">统一计税</el-radio>
            <el-radio :label="2">分项计税</el-radio>
          </el-radio-group>
        </span>
        <span>
          <el-button size="small" @click="onReset" v-if="isShowReset">复位</el-button>
          <el-button
            v-if="isShowDeleteBtn"
            type="text"
            size="small"
            class="close"
            icon="el-icon-close"
            @click="onClose"
          />
        </span>
      </span>
    </h3>
    <!--  分项计税表格  -->
    <el-table
      :header-cell-style="{
        backgroundColor: !isPreview ? '#f3f8ff!important' : '#ffff!important'
      }"
      :data="tableData"
      highlight-current-row
      style="width: 100%"
      border
      :cell-class-name="tableCellClassName"
    >
      <el-table-column label="序号" type="index" width="70" fixed="left" />
      <el-table-column min-width="300" fixed="left">
        <template slot="header" slot-scope="scope">
          <span v-if="!isPreview" class="star">*</span>
          <span>内容</span>
        </template>

        <template slot-scope="{ row }">
          <div class="body">{{ row.body || '-' }}</div>
        </template>
      </el-table-column>

      <el-table-column property="rate" min-width="150" :formatter="formatter">
        <template slot="header" slot-scope="{ row }">
          <span v-if="!isPreview" class="star">*</span>
          <span>税率</span>
        </template>

        <template slot-scope="{ row, column }">
          <div v-if="getIsShow(column.property)" class="body">{{ row.rate || '-' }}</div>
          <template v-else>
            <el-input
              v-if="!getIsModify(row, column)"
              clearable
              v-model.number="row.rate"
              type="number"
              placeholder="请输入税率"
              @change="onChangeRate(row)"
            >
              <template slot="append">%</template>
            </el-input>
            <el-tooltip
              v-else
              effect="light"
              :content="getRawData(row, column)"
              placement="top-end"
              popper-class="tooltip"
            >
              <el-input
                clearable
                v-model.number="row.rate"
                type="number"
                placeholder="请输入税率"
                @change="onChangeRate(row)"
              >
                <template slot="append">%</template>
              </el-input>
            </el-tooltip>
          </template>
        </template>
      </el-table-column>

      <el-table-column property="totalPrice" min-width="120" v-if="!isTemplate">
        <template slot="header" slot-scope="scope">
          <span v-if="!isPreview" class="star">*</span>
          <span>合价（元）</span>
        </template>

        <template slot-scope="{ row }">
          <div class="total-orange">{{ [undefined, null, ''].includes(row.totalPrice) ? '-' : row.totalPrice }}</div>
        </template>
      </el-table-column>

      <el-table-column property="memo" label="备注说明" min-width="200" :formatter="formatter" v-if="!isTemplate">
        <template slot-scope="{ row, column }">
          <div v-if="getIsShow(column.property)" class="body">{{ row.memo || '-' }}</div>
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

      <el-table-column v-if="!isPreview" property="address" label="操作" min-width="100" fixed="right">
        <template slot-scope="{ row }">
          <span v-if="isLook">-</span>
          <el-button v-else type="text" @click="onDelete(row)">删除</el-button>
        </template>
      </el-table-column>
    </el-table>
    <!--  统一计税表格  -->
  </div>
</template>

<script>
import _ from 'lodash'
import Decimal from 'decimal.js'
import { formatter } from '@/utils/util'

export default {
  name: 'TaxFeeSection',
  props: {
    isTemplate: {
      type: Boolean,
      default: false
    },
    isPreview: {
      type: Boolean,
      default: false
    },
    isLook: {
      type: Boolean
    },
    // 统一计税原数据 用于复位
    copyUnifiedTaxFeeSectionData: {
      type: Array
    },
    // 分项计税原数据 用于复位
    copySubItemTaxFeeSectionData: {
      type: Array
    },
    // 人工费及其他部分
    laborCostsOtherExpensesData: {
      type: Array
    },
    // 一设备器材部分
    equipmentData: {
      type: Array
    },
    // 二、安装调试费部分
    installationDebuggingFees: {
      type: Array
    },
    // 统一计税
    unifiedTaxFeeSectionData: {
      type: Array
    },
    // 分项计税
    subItemTaxFeeSectionData: {
      type: Array
    },
    // 维护费
    maintenanceFeesData: {
      type: Array
    },
    no: {
      default: () => '二',
      type: String
    },
    // 1-统一计税、2-分项计税
    type: {},
    isShowToolTip: {
      type: Boolean
    },
    // 可编辑的数组 property组成的数组
    editableArr: {
      type: Array,
      default: () => []
    },
    isShowReset: {
      type: Boolean
    },
    isShowDeleteBtn: {
      type: Boolean
    }
  },
  watch: {
    installationDebuggingFees: {
      handler(newData) {
        // 统一计税
        if (`${this.taxType}` === '1') {
          this.calcAllTotal()
        } else {
          this.calcOneTwo(newData, '2')
        }
      },
      deep: true
    },
    laborCostsOtherExpensesData: {
      handler(newData) {
        // 统一计税
        if (`${this.taxType}` === '1') {
          this.calcAllTotal()
        } else {
          this.updateData(newData)
        }
      },
      deep: true
    },
    maintenanceFeesData: {
      handler(newData) {
        // 统一计税
        if (`${this.taxType}` === '1') {
          this.calcAllTotal()
        } else {
          this.updateData(newData)
        }
      },
      deep: true
    },
    // 监听 二、安装调试费部分 计算税费
    equipmentData: {
      handler(newData) {
        this.calcOneTwo(newData, '1')
        // 统一计税
        if (`${this.taxType}` === '1') {
          this.calcAllTotal()
        } else {
          this.calcOneTwo(newData, '1')
        }
      },
      deep: true
    }
  },
  data() {
    return {
      isDelete: false // 是否删除当前模块
      // taxType: 2 // 1-统一计税、2-分项计税
    }
  },
  computed: {
    // 表格数据
    tableData: {
      get() {
        return `${this.taxType}` === '2' ? this.subItemTaxFeeSectionData : this.unifiedTaxFeeSectionData
      },
      set(value) {
        const update = `${this.taxType}` === '2' ? 'update:subItemTaxFeeSectionData' : 'update:unifiedTaxFeeSectionData'
        return this.$emit(update, value)
      }
    },
    taxType: {
      get() {
        return this.type
      },
      set(value) {
        this.$emit('update:type', value)
      }
    }
  },
  methods: {
    /**
     * 如果是查看 或者 不能编辑的就处于显示状态
     * @param property
     * @returns {boolean}
     */
    getIsShow(property) {
      return this.isLook || !this.editableArr.includes(property)
    },
    /**
     * 统一计税
     */
    calcAllTotal() {
      const t1 = this.getTotal(this.equipmentData)
      const t2 = this.getTotal(this.installationDebuggingFees)
      const t3 = this.getTotal(this.laborCostsOtherExpensesData)
      const t4 = this.getTotal(this.maintenanceFeesData)
      const total = t1 + t2 + t3 + t4
      if (typeof total !== 'number') {
        return
      }
      // 计算合价
      if (this.tableData.length) {
        const result = this.tableData.find((itemY) => '0' === `${itemY.sortNumber}`)
        if (result && result.rate) {
          this.$set(result, 'totalPrice', new Decimal((total * result.rate) / 100).toFixed(2))
        }
      }
    },
    getTotal(newData) {
      if (!Array.isArray(newData)) {
        return 0 // 如果 newData 不是数组 返回0
      }
      const validate = [null, undefined, '']
      return newData.reduce((pre, next) => {
        if (`${next.taxed}` === '1' && !validate.includes(next.totalPrice)) {
          return pre + new Decimal(next.totalPrice).toNumber()
        }
        return pre
      }, 0)
    },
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
    calcTotal(newData) {
      if (!newData) {
        return 0
      }
      this.tableData.forEach((itemX) => {
        // 统一设置
        itemX.taxType = this.taxType // 计税方式：1-统一计税、2-分项计税
        const result = newData.find((itemY) => itemX.sortNumber === itemY.sortNumber)
        if (!result) {
          return
        }
        const validate = [null, undefined, '']
        // 如果不计算税 直接0
        if (`${result.taxed}` !== '1') {
          this.$set(itemX, 'totalPrice', 0)
          return
        }
        if (
          !validate.includes(result.settleUnitPrice) &&
          !validate.includes(result.installQuantity) &&
          !validate.includes(itemX.rate)
        ) {
          const total = new Decimal(result.settleUnitPrice * result.installQuantity)
          const calcTotal = new Decimal((total * itemX.rate) / 100).toFixed(2)
          this.$set(itemX, 'totalPrice', calcTotal)
        } else {
          this.$set(itemX, 'totalPrice', 0)
        }
      })
    },
    /**
     * 选择价格 计算合价
     */
    onChangeRate(row) {
      if (row.rate) {
        row.rate = new Decimal(row.rate).toFixed(2)
      }
      // 统一计税
      if (`${this.taxType}` === '1') {
        this.calcAllTotal()
      } else {
        // 分项计税
        this.calcTotal(this.maintenanceFeesData)
        this.calcTotal(this.laborCostsOtherExpensesData)
        this.calcOneTwo(this.installationDebuggingFees, '2')
        this.calcOneTwo(this.equipmentData, '1')
      }
    },
    /**
     * 点击删除
     */
    async onClose() {
      await this.$esConfirm({ content: `确定删除税费部分？` })
      this.tableData = []
      // 是否删除了当前模板显示
      this.isDelete = true
      this.$emit('delete', 'TaxFeeSection')
    },
    /**
     * 复位
     */
    onReset() {
      // 分项复位 使用 人工费及其他部分的数据进行复位
      if (`${this.taxType}` === '2') {
        this.tableData = _.cloneDeep(this.copySubItemTaxFeeSectionData)
      } else {
        // 统一复位使用 unifiedTaxFeeSectionData 复位
        this.tableData = _.cloneDeep(this.copyUnifiedTaxFeeSectionData)
      }
    },
    /**
     * 表格设置类
     * @param column
     * @param row
     * @returns {string}
     */
    tableCellClassName({ column, row }) {
      const isInclude = ['rate', 'memo'].includes(column.property)
      if (isInclude) {
        // 判断是否修改过原始值
        if (this.getIsModify(row, column)) {
          return 'cell-parent-container orange'
        }

        return 'cell-parent-container'
      }

      // 判断是否修改过原始值
      if (this.getIsModify(row, column)) {
        return 'orange'
      }
    },
    /**
     * 删除
     */
    async onDelete(row) {
      await this.$esConfirm({ content: `确定删除？` })
      this.tableData = this.tableData.filter((item) => item !== row)
    },
    /**
     * 点击修改计税方式
     */
    onChangeType() {
      this.$emit('changeType', this.taxType)
    },
    /**
     * 计算 设备器材费-税费
     * 计算 安装调试费-税费
     */
    calcOneTwo(newData, type) {
      if (!Array.isArray(newData)) {
        return // 如果 newData 不是数组 返回
      }
      const validate = [null, undefined, '']
      const total = newData.reduce((pre, next) => {
        if (`${next.taxed}` === '1' && !validate.includes(next.totalPrice)) {
          return pre + new Decimal(next.totalPrice).toNumber()
        }
        return pre
      }, 0)
      // 计算合价
      const result = this.tableData.find((itemY) => type === `${itemY.sortNumber}`)
      if (!result) {
        return
      }

      // 判断无数据
      if (!result.rate && typeof result.rate !== 'number') {
        return
      }
      this.$set(result, 'totalPrice', new Decimal((total * result.rate) / 100).toFixed(2))
    },
    /**
     * 更新数据
     */
    updateData(newData) {
      // 统一计税
      if (`${this.taxType}` === '1') {
        this.calcAllTotal()
      } else {
        // 分项计税
        // 新增或更新数据检测
        newData.forEach((newItem) => {
          let existingIndex = -1
          // 使用sortNumber 获取关联
          existingIndex = this.tableData.findIndex((tableItem) => tableItem.sortNumber === newItem.sortNumber)

          if (existingIndex === -1) {
            // 如果 tableData 中不存在此项，则添加
            const clonedItem = _.cloneDeep(newItem)
            if (typeof clonedItem.body === 'string') {
              clonedItem.body += '-税费' // 添加 "-税费" 字样
            }
            this.tableData.push(clonedItem)
          } else {
            // 如果已经存在，检查是否有变化
            if (!_.isEqual(this.tableData[existingIndex], newItem)) {
              // 深拷贝更新数据
              const updatedItem = _.cloneDeep(newItem)
              const oldItem = this.tableData[existingIndex]
              if (typeof updatedItem.body === 'string') {
                updatedItem.body += '-税费' // 添加 "-税费" 字样
              }
              updatedItem.rate = oldItem.rate // 保留之前的税率
              updatedItem.memo = oldItem.memo // 保留之前的备注描述
              this.tableData[existingIndex] = updatedItem
            }
          }
        })

        // 删除数据检测
        this.tableData = this.tableData.filter((tableItem) => {
          // 【设备器材费-税】【安装调试费-税费】 这里不处理删除 在外面处理
          if ([3, 4].includes(tableItem.type)) {
            return true
          }
          return newData.some((newItem) => newItem.sortNumber === tableItem.sortNumber)
        })
        // 计算合价
        this.calcTotal(newData)
      }
    }
  }
}
</script>

<style lang="scss" scoped>
.tax-fee-section {
  @import 'common';
  .title {
    background-color: #f3f8ff;
    padding: 6px 12px;
    border: 1px solid #ebebeb;
    font-size: 14px;
    .close {
      cursor: pointer;
      font-size: 16px;
    }
  }
  .right-text {
    font-family: PingFang-Regular;
    margin-right: 8px;
    color: #676767;
    font-size: 12px;
  }
  /deep/ .el-radio__label {
    font-size: 13px;
    font-weight: 500;
  }
}
</style>

<!-- 自定义表格相关样式  -->
<style lang="scss">
.tax-fee-section {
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
    text-align: center;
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
