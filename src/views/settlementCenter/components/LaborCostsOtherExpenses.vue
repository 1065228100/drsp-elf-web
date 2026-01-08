<!--  人工费及其他部分  -->
<template>
  <div class="labor-costs-other-expenses" v-if="!isDelete">
    <h3 class="title flex-space-between">
      <span>{{ no }}、人工费及其他部分</span>
      <span v-if="!isLook" class="flex-space-between">
        <el-button size="small" @click="onReset" v-if="isShowReset">复位</el-button>
        <el-button size="small" @click="onAdd">+结算项</el-button>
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
      <el-table-column property="body" min-width="200" fixed="left">
        <template slot="header" slot-scope="scope">
          <span v-if="!isPreview" class="star">*</span>
          <span>内容</span>
        </template>

        <template slot-scope="{ row, column }">
          <!--    只有自定义的内容并且处于编辑状态才可以编辑，type为0是自定义的   -->
          <el-input
            v-if="!isLook && [0, '0'].includes(row.type)"
            v-model="row.body"
            placeholder="请输入内容"
            clearable
          />
          <div v-else class="body">
            {{ row.body || '-' }}
          </div>
        </template>
      </el-table-column>

      <el-table-column property="explains" min-width="200">
        <template slot="header" slot-scope="scope">
          <span v-if="!isPreview" class="star">*</span>
          <span>说明</span>
        </template>

        <template slot-scope="{ row, column }">
          <span v-if="getIsShow(column.property)" class="body">{{ row.explains || '-' }}</span>
          <template v-else>
            <el-input v-if="!getIsModify(row, column)" v-model="row.explains" placeholder="请输入说明" clearable />
            <el-tooltip
              v-else
              effect="light"
              :content="getRawData(row, column)"
              placement="top-end"
              popper-class="tooltip"
            >
              <el-input v-model="row.explains" placeholder="请输入说明" clearable />
            </el-tooltip>
          </template>
        </template>
      </el-table-column>

      <el-table-column property="installQuantity" min-width="100" v-if="!isTemplate">
        <template slot="header" slot-scope="scope">
          <span v-if="!isPreview" class="star">*</span>
          <span>数量</span>
        </template>
      </el-table-column>

      <el-table-column property="settleUnitPrice" min-width="100">
        <template slot="header" slot-scope="scope">
          <span v-if="!isPreview" class="star">*</span>
          <span>单价（元）</span>
        </template>
        <template slot-scope="{ row, column }">
          <div v-if="getIsShow(column.property)" class="body">{{ row.settleUnitPrice || '-' }}</div>
          <template v-else>
            <el-input
              v-if="!getIsModify(row, column)"
              v-model.number="row.settleUnitPrice"
              type="number"
              clearable
              placeholder="请输入单价"
              @change="onChangePrice(row)"
            />
            <el-tooltip
              v-else
              effect="light"
              :content="getRawData(row, column)"
              placement="top-end"
              popper-class="tooltip"
            >
              <el-input
                v-model.number="row.settleUnitPrice"
                type="number"
                clearable
                placeholder="请输入单价"
                @change="onChangePrice(row)"
              />
            </el-tooltip>
          </template>
        </template>
      </el-table-column>

      <el-table-column property="totalPrice" min-width="100" :formatter="formatter" v-if="!isTemplate">
        <template slot="header" slot-scope="scope">
          <span v-if="!isPreview" class="star">*</span>
          <span>合价（元）</span>
        </template>
        <template slot-scope="{ row }">
          <div class="total-orange">{{ [undefined, null, ''].includes(row.totalPrice) ? '-' : row.totalPrice }}</div>
        </template>
      </el-table-column>

      <el-table-column
        property="memo"
        label="备注说明"
        show-overflow-tooltip
        min-width="100"
        :formatter="formatter"
        v-if="!isTemplate"
      >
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

      <el-table-column property="taxed" min-width="100" v-if="!isPreview">
        <template slot="header" slot-scope="scope">
          <span v-if="!isPreview" class="star">*</span>
          <span>计税</span>
        </template>

        <template slot-scope="{ row, column }">
          <el-radio-group
            v-if="!getIsModify(row, column) && !isPreview"
            v-model="row.taxed"
            :disabled="getIsShow(column.property)"
          >
            <el-radio class="radio" :label="1">是</el-radio>
            <el-radio :label="0">否</el-radio>
          </el-radio-group>

          <div v-else-if="isPreview">{{ row.taxed === 1 ? '是' : row.taxed === 0 ? '否' : '--' }}</div>

          <el-tooltip
            v-else
            effect="light"
            :content="getRawData(row, column, 'radio')"
            placement="top-end"
            popper-class="tooltip"
          >
            <el-radio-group v-if="!isPreview" v-model="row.taxed" :disabled="isLook">
              <el-radio class="radio" :label="1">是</el-radio>
              <el-radio :label="0">否</el-radio>
            </el-radio-group>
            <div v-else>{{ row.taxed === 1 ? '是' : row.taxed === 0 ? '否' : '--' }}</div>
          </el-tooltip>
        </template>
      </el-table-column>

      <el-table-column v-if="!isPreview" property="address" label="操作" min-width="100" fixed="right">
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
  name: 'LaborCostsOtherExpenses',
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
      type: Array,
      default: () => []
    },
    isLook: {
      type: Boolean
    },
    // 原数据 用于复位
    copyLaborCostsOtherExpensesData: {
      type: Array
    },
    // 1.2库存及其它器材信息 用于计算合价
    otherEquipmentData: {},
    // 1.1信息化器材部分 用于计算合价
    informationTechnologyEquipmentData: {},
    no: {
      default: () => '三',
      type: String
    },
    isShowReset: {
      type: Boolean
    },
    isShowToolTip: {
      type: Boolean
    },
    // 可编辑的数组 property组成的数组
    editableArr: {
      type: Array,
      default: () => []
    },
    isShowDeleteBtn: {
      type: Boolean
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
     * 点击删除
     */
    async onClose() {
      await this.$esConfirm({ content: `确定删除人工费及其他部分？` })
      this.tableData = []
      // 是否删除了当前模板显示
      this.isDelete = true
      this.$emit('delete', 'LaborCostsOtherExpenses')
    },
    /**
     * 复位
     */
    onReset() {
      this.tableData = _.cloneDeep(this.copyLaborCostsOtherExpensesData)
    },
    /**
     * 表格设置类
     * @param column
     * @param row
     * @returns {string}
     */
    tableCellClassName({ column, row }) {
      const isInclude = ['body', 'rate', 'explains', 'settleUnitPrice', 'memo'].includes(column.property)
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
        taxed: 1,
        installQuantity: 1, // 默认数量
        type: 0 // 类型: 0其他
      })
    },
    /**
     * 选择价格 计算合价
     */
    onChangePrice(row) {
      if (!row.settleUnitPrice || !row.installQuantity) {
        this.$set(row, 'totalPrice', 0)
        return
      }
      const invalidValue = [null, undefined, '']
      // 取两位小数
      this.$set(row, 'settleUnitPrice', new Decimal(row.settleUnitPrice).toFixed(2))
      // 单价和数量都有值的时候 才计算总价
      if (!invalidValue.includes(row.installQuantity) && !invalidValue.includes(row.settleUnitPrice)) {
        const total = Number(row.settleUnitPrice) * Number(row.installQuantity)
        this.$set(row, 'totalPrice', new Decimal(total).toFixed(2))
      }
    }
  }
}
</script>

<style scoped lang="scss">
/deep/.el-radio {
  font-weight: 400;
}
.labor-costs-other-expenses {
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

<!-- 自定义表格相关样式  -->
<style lang="scss">
.labor-costs-other-expenses {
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
