<!--   安装调试费部分  -->
<template>
  <div class="inventory-other-equipment-info" v-if="!isDelete">
    <h3 class="title flex-space-between">
      <span>{{ no }}、安装调试费部分</span>
      <span v-if="!isLook" class="flex-space-between">
        <el-button v-if="isShowAdd" size="small" @click="onAdd">+结算项</el-button>
        <el-button v-if="isShowReset" size="small" class="mr8" @click="onReset">复位</el-button>
        <el-button
          v-if="isShowDeleteBtn"
          type="text"
          size="small"
          class="close"
          icon="el-icon-close"
          @click="onClose"
        />
      </span>
    </h3>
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
      <el-table-column property="name" min-width="300" fixed="left">
        <template slot="header" slot-scope="scope">
          <span v-if="!isPreview" class="star">*</span>
          <span>内容</span>
        </template>

        <template slot-scope="{ row }">
          <div class="body" v-if="isLook || !row.customerId">{{ row.body || '-' }}</div>
          <el-input v-if="row.customerId && !isLook" v-model="row.body" placeholder="请输入内容" />
        </template>
      </el-table-column>

      <el-table-column property="rate" min-width="150" v-if="installFeeType === 'SCALE'">
        <template slot="header" slot-scope="{ row }">
          <span v-if="!isPreview" class="star">*</span>
          <span>费率</span>
        </template>

        <template slot-scope="{ row, column }">
          <div v-if="getIsShow(column.property)" class="body">{{ row.rate || '-' }}</div>
          <template v-else>
            <el-input
              v-if="!getIsModify(row, column)"
              v-model.number="row.rate"
              clearable
              type="number"
              placeholder="请输入费率"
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
                v-model.number="row.rate"
                clearable
                type="number"
                placeholder="请输入费率"
                @change="onChangeRate(row)"
              >
                <template slot="append">%</template>
              </el-input>
            </el-tooltip>
          </template>
        </template>
      </el-table-column>

      <el-table-column property="totalPrice" min-width="120" :formatter="formatter" v-if="!isTemplate">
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

      <el-table-column property="taxed" min-width="140" v-if="!isPreview">
        <template slot="header" slot-scope="scope">
          <span v-if="!isPreview" class="star">*</span>
          <span>计税</span>
        </template>

        <template slot-scope="{ row, column }">
          <div v-if="isPreview">{{ row.taxed === 1 ? '是' : row.taxed === 0 ? '否' : '--' }}</div>
          <el-radio-group
            v-else-if="!getIsModify(row, column)"
            @change="changeTaxed"
            v-model="row.taxed"
            :disabled="isLook"
          >
            <el-radio class="radio" :label="1">是</el-radio>
            <el-radio :label="0">否</el-radio>
          </el-radio-group>

          <el-tooltip
            v-else
            effect="light"
            :content="getRawData(row, column, 'radio')"
            placement="top-end"
            popper-class="tooltip"
          >
            <div v-if="isPreview">{{ row.taxed === 1 ? '是' : row.taxed === 0 ? '否' : '--' }}</div>
            <el-radio-group v-else v-model="row.taxed" :disabled="isLook">
              <el-radio class="radio" :label="1">是</el-radio>
              <el-radio :label="0">否</el-radio>
            </el-radio-group>
          </el-tooltip>
        </template>
      </el-table-column>

      <el-table-column v-if="!isPreview" label="操作" min-width="100" fixed="right">
        <template slot-scope="{ row }">
          <span v-if="isLook">-</span>
          <el-button v-else type="text" @click="onDelete(row)">删除</el-button>
        </template>
      </el-table-column>
    </el-table>
  </div>
</template>

<script>
import _ from 'lodash'
import Decimal from 'decimal.js'
import { formatter } from '@/utils/util'
export default {
  name: 'InstallationDebuggingFeesTable',
  props: {
    isPreview: {
      type: Boolean,
      default: false
    },
    data: {
      type: Array,
      default: () => []
    },
    isLook: {
      type: Boolean
    },
    // 原数据 用于复位
    copyInstallationDebuggingFees: {
      type: Array
    },
    // 1.2库存及其它器材信息 用于计算合价
    otherEquipmentData: {},
    // 1.1信息化器材部分 用于计算合价
    informationTechnologyEquipmentData: {},
    no: {
      default: () => '二',
      type: String
    },
    isShowToolTip: {
      type: Boolean
    },
    isShowAdd: {
      type: Boolean
    },
    isShowReset: {
      type: Boolean
    },
    // 可编辑的数组 property组成的数组
    editableArr: {
      type: Array,
      default: () => []
    },
    isShowDeleteBtn: {
      type: Boolean
    },
    installFeeType: {
      type: String
    },
    isTemplate: {
      type: Boolean,
      default: false
    }
  },
  data() {
    return {
      isDelete: false // 是否删除当前模块
    }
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
    },
    allEquipments() {
      return [...this.informationTechnologyEquipmentData, ...this.otherEquipmentData]
    }
  },
  watch: {
    otherEquipmentData: {
      handler() {
        this.getTotalPrice()
      },
      deep: true
    },
    informationTechnologyEquipmentData: {
      handler() {
        this.getTotalPrice()
      },
      deep: true
    },
    // 安装调试费用的计费方式
    installFeeType: {
      handler() {
        this.getTotalPrice()
      },
      deep: true,
      immediate: true
    }
    // // 1.1信息化器材部分 用于调试费收取方式
    // allEquipments: {
    //   handler() {
    //     this.getTotalPrice()
    //   },
    //   deep: true
    // }
  },
  methods: {
    /**
     * 计算安装调试费用
     */
    changeTaxed() {
      this.getTotalPrice()
    },
    /**
     * 如果是查看 或者 不能编辑的就处于显示状态
     * @param property
     * @returns {boolean}
     */
    getIsShow(property) {
      return this.isLook || !this.editableArr.includes(property)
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
    getRawData(row, column, type) {
      const field = column.property
      const rawData = row.original || {}
      if (type === 'radio') {
        const map = {
          0: '否',
          1: '是'
        }
        return map[rawData[field]] || ''
      }
      return [null, undefined, ''].includes(rawData[field]) ? '' : `${rawData[field]}`
    },
    formatter,
    /**
     * 计算 1.1 信息化器材部分 甲的计税 总价
     */
    calcTotal() {
      // 计算乙类 需要计税
      // 1.1 信息化器材部分都是乙类 如果没有选择结算 则不需要计税了，为0
      let bTotal1 = this.informationTechnologyEquipmentData.reduce((pre, next) => {
        // 判断是否结算
        if (next.settled !== 1) {
          return pre
        }
        if (['', null, undefined].includes(next.totalPrice)) {
          return pre
        }

        // 如果计算税率 + 不计算税率 默认当为0
        return pre + new Decimal(next.totalPrice).toNumber()
      }, 0)
      // 计算 1.2 库存及其它器材信息中的甲和乙
      let bTotal2 = 0
      let aTotal = this.otherEquipmentData.reduce((pre, next) => {
        // 判断是否结算
        if (next.settled !== 1) {
          return pre
        }
        // 甲供
        if (`${next.provided}` === '1') {
          if (['', null, undefined].includes(next.totalPrice)) {
            return pre
          }
          return pre + new Decimal(next.totalPrice).toNumber()
        } else if (`${next.provided}` === '0') {
          // 乙供
          // 判断非空
          if (['', null, undefined].includes(next.totalPrice)) {
            return pre
          }
          // 判断是否计算税率，如果计算的就相加不计算就不加
          // 如果计算税率 + ，不计算税率 默认当为0
          bTotal2 += new Decimal(next.totalPrice).toNumber()
          return pre
        }
      }, 0)

      const bTotal = bTotal1 + bTotal2
      // 甲的税率
      const a = this.tableData.find((item) => `${item.provided}` === '1')
      const aRate = _.get(a, 'rate')
      // 乙的税率
      const b = this.tableData.find((item) => `${item.provided}` === '0')
      const bRate = _.get(b, 'rate')
      this.tableData.forEach((item) => {
        // 如果是甲供
        if (`${item.provided}` === '1') {
          const total = new Decimal((aTotal * aRate) / 100).toFixed(2)
          this.$set(a, 'totalPrice', total)
        } else {
          const total = new Decimal((bTotal * bRate) / 100).toFixed(2)
          this.$set(b, 'totalPrice', total)
        }
      })
    },
    /**
     * 选择价格 计算合价
     */
    onChangeRate() {
      this.getTotalPrice()
    },
    /**
     * 点击删除
     */
    async onClose() {
      await this.$esConfirm({ content: `确定删除安装调试费部分？` })
      this.tableData = []
      // 是否删除了当前模板显示
      this.isDelete = true
      this.$emit('delete', 'InstallationDebuggingFeesTable')
    },
    /**
     * 复位
     */
    onReset() {
      this.tableData = _.cloneDeep(this.copyInstallationDebuggingFees)
      this.$nextTick(() => {
        this.getTotalPrice()
      })
    },
    /**
     * 表格设置类
     * @param column
     * @param row
     * @returns {string}
     */
    tableCellClassName({ column, row }) {
      const isInclude = ['name', 'rate', 'memo'].includes(column.property)
      if (isInclude) {
        // if (isZero(row.totalPrice)) {
        //   return 'cell-parent-container red'
        // }

        // 判断是否修改过原始值
        if (this.getIsModify(row, column)) {
          return 'cell-parent-container orange'
        }

        return 'cell-parent-container'
      }

      // if (isZero(row.totalPrice)) {
      //   return 'red'
      // }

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
     * 新增
     * 计税默认是
     * 器材类型 1:信息化器材 2:辅助器材 3:其他结算器材
     */
    onAdd() {
      this.tableData.push({
        sortNumber: Math.random() * 1000, // 序号, // sortNumber 新增时候传 四、税费部分会用到
        taxed: 0,
        customerId: Math.random() * 1000
      })
    },
    /**
     * 计算安装调试费用
     */
    changeInstallFeeType() {
      if (this.installFeeType === 'FIX') {
        // 计算甲供并且是需要结算的合计
        const aTotal = this.allEquipments.reduce((pre, next) => {
          if (`${next.provided}` === '1' && next.settled === 1) {
            return (
              pre +
              new Decimal(next.fixedInstallFee || 0).toNumber() * new Decimal(next.installQuantity || 1).toNumber()
            )
          }
          return pre
        }, 0)
        // 计算乙供并且是需要结算的合计
        const bTotal = this.allEquipments.reduce((pre, next) => {
          if (`${next.provided}` === '0' && next.settled === 1) {
            return (
              pre +
              new Decimal(next.fixedInstallFee || 0).toNumber() * new Decimal(next.installQuantity || 1).toNumber()
            )
          }
          return pre
        }, 0)
        this.tableData.forEach((item) => {
          // 如果是甲供
          if (`${item.provided}` === '1') {
            this.$set(item, 'totalPrice', new Decimal(aTotal).toFixed(2))
          } else {
            this.$set(item, 'totalPrice', new Decimal(bTotal).toFixed(2))
          }
        })
      }
    },
    /**
     * 计算合价
     */
    getTotalPrice() {
      this.installFeeType === 'FIX' ? this.changeInstallFeeType() : this.calcTotal()
    }
  }
}
</script>

<style scoped lang="scss">
/deep/.el-radio {
  font-weight: 400;
}
.inventory-other-equipment-info {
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
<!-- 自定义表格相关样式  -->
<style lang="scss">
.inventory-other-equipment-info {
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
  .red {
    border: 1px solid #ffa4a4 !important;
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
