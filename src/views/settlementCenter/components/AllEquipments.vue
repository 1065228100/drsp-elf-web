<!--   库存及其它器材信息  -->
<template>
  <div class="inventory-other-equipment-info">
    <TableTitle v-if="isShowTitle" title="结算规则详情" @click="onEdit" :is-show-btn="isEdit" />
    <h3 class="title flex-space-between">
      <span>{{ no0 }}、设备器材部分</span>
      <h3 class="flex-space-between">
        <span class="right-text" v-if="!isPreview">
          <span v-if="!isPreview" class="star">*</span>
          <span v-if="!isPreview">调试费收取方式：</span>
          <span v-if="isPreview">
            {{ copyInstallFeeType === 'FIX' ? '定额' : '比例' }}
          </span>
          <el-radio-group v-else v-model="copyInstallFeeType" :disabled="isLook">
            <el-radio class="radio" label="SCALE">比例</el-radio>
            <el-radio label="FIX">定额</el-radio>
          </el-radio-group>
        </span>
        <el-button size="small" @click="onAdd" v-if="!isLook">+库存结算项</el-button>
        <!-- 信息化结算项 -->
        <el-button size="small" @click="onAddInformationEquipment" v-if="!isLook && isTemplate"
          >+信息化结算项</el-button
        >
      </h3>
      <!-- <el-button
        v-if="!isLook && isDelete"
        type="text"
        size="small"
        class="close"
        icon="el-icon-close"
        @click="onClose"
      /> -->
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
      <el-table-column label="序号" type="index" width="65" fixed="left" />
      <template v-if="!isPreview">
        <!-- 出库信息（查看出库用） -->
        <el-table-column label="出库信息（查看出库用）">
          <template slot="header" slot-scope="scope">
            <span>出库信息（查看出库用）</span>
            <el-button type="text" @click="showExpand = !showExpand"
              >{{ showExpand ? '收起' : '查看' }}扩展
              <i :class="showExpand ? ' el-icon-d-arrow-left' : 'el-icon-d-arrow-right'" />
            </el-button>
          </template>

          <el-table-column property="name" min-width="130" fixed="left" show-overflow-tooltip>
            <template slot="header" slot-scope="scope">
              <span v-if="!isPreview" class="star">*</span>
              <span>器材名称</span>
            </template>

            <template slot-scope="{ row, column }">
              <el-tooltip
                effect="light"
                :content="getRawData(row, column)"
                placement="top-end"
                popper-class="tooltip"
                :disabled="!getIsModify(row, column)"
              >
                <div style="height: 100%">
                  <div class="body">{{ row.name || '--' }}</div>
                </div>
              </el-tooltip>
            </template>
          </el-table-column>

          <el-table-column property="brand" label="品牌" min-width="70" :formatter="formatter">
            <template slot-scope="{ row, column }">
              <el-tooltip
                effect="light"
                :content="getRawData(row, column)"
                placement="top-end"
                popper-class="tooltip"
                :disabled="!getIsModify(row, column)"
              >
                <div style="height: 100%">
                  <div v-if="getIsShow(column.property)" class="body">{{ row.brand || '-' }}</div>
                  <el-input v-else clearable v-model="row.brand" placeholder="请输入品牌" />
                </div>
              </el-tooltip>
            </template>
          </el-table-column>

          <el-table-column property="modelNumber" label="型号" min-width="70" :formatter="formatter">
            <template slot-scope="{ row, column }">
              <el-tooltip
                effect="light"
                :content="getRawData(row, column)"
                placement="top-end"
                popper-class="tooltip"
                :disabled="!getIsModify(row, column)"
              >
                <div style="height: 100%">
                  <div v-if="getIsShow(column.property)" class="body">{{ row.modelNumber || '-' }}</div>
                  <el-input v-else clearable v-model="row.modelNumber" placeholder="请输入型号" />
                </div>
              </el-tooltip>
            </template>
          </el-table-column>
        </el-table-column>
        <!-- 出库信息（查看出库用） -->

        <!-- 扩展（打印结算用） -->
        <template v-if="showExpand">
          <el-table-column row-class-name="expand-row" label="扩展（打印结算用）">
            <template slot="header" slot-scope="scope">
              <span class="expand-row">扩展（打印结算用）</span>
            </template>
            <el-table-column property="expandName" min-width="150" fixed="left" show-overflow-tooltip>
              <template slot="header" slot-scope="scope">
                <span v-if="!isPreview" class="expand-row">*</span>
                <span class="expand-row">器材名称</span>
              </template>

              <template slot-scope="{ row, column }">
                <el-tooltip
                  effect="light"
                  :content="getRawData(row, column)"
                  placement="top-end"
                  popper-class="tooltip"
                  :disabled="!getIsModify(row, column)"
                >
                  <div style="height: 100%">
                    <div v-if="getIsShow(column.property)" class="body">{{ row.expandName || '-' }}</div>
                    <el-input v-else clearable v-model="row.expandName" placeholder="请输入器材名称" />
                  </div>
                </el-tooltip>
              </template>
            </el-table-column>

            <el-table-column property="expandBrand" label="品牌" min-width="150" :formatter="formatter">
              <template slot="header" slot-scope="scope">
                <span v-if="!isPreview" class="expand-row">*</span>
                <span class="expand-row">品牌</span>
              </template>
              <template slot-scope="{ row, column }">
                <el-tooltip
                  effect="light"
                  :content="getRawData(row, column)"
                  placement="top-end"
                  popper-class="tooltip"
                  :disabled="!getIsModify(row, column)"
                >
                  <div style="height: 100%">
                    <div v-if="getIsShow(column.property)" class="body">{{ row.expandBrand || '-' }}</div>
                    <el-input v-else clearable v-model="row.expandBrand" placeholder="请输入品牌" />
                  </div>
                </el-tooltip>
              </template>
            </el-table-column>

            <el-table-column property="expandModelNumber" label="型号" min-width="150" :formatter="formatter">
              <template slot="header" slot-scope="scope">
                <span v-if="!isPreview" class="expand-row">*</span>
                <span class="expand-row">型号</span>
              </template>
              <template slot-scope="{ row, column }">
                <el-tooltip
                  effect="light"
                  :content="getRawData(row, column)"
                  placement="top-end"
                  popper-class="tooltip"
                  :disabled="!getIsModify(row, column)"
                >
                  <div style="height: 100%">
                    <div v-if="getIsShow(column.property)" class="body">{{ row.expandModelNumber || '-' }}</div>
                    <el-input v-else clearable v-model="row.expandModelNumber" placeholder="请输入型号" />
                  </div>
                </el-tooltip>
              </template>
            </el-table-column>
          </el-table-column>
        </template>
        <!-- 扩展（打印结算用） -->
      </template>
      <!-- 打印预览展示 -->
      <template v-else>
        <el-table-column property="expandName" min-width="150" fixed="left" show-overflow-tooltip>
          <template slot="header" slot-scope="scope">
            <span>器材名称</span>
          </template>

          <template slot-scope="{ row, column }">
            <el-tooltip
              effect="light"
              :content="getRawData(row, column)"
              placement="top-end"
              popper-class="tooltip"
              :disabled="!getIsModify(row, column)"
            >
              <div style="height: 100%">
                <div v-if="getIsShow(column.property)" class="body">{{ row.expandName || '-' }}</div>
                <el-input v-else clearable v-model="row.expandName" placeholder="请输入器材名称" />
              </div>
            </el-tooltip>
          </template>
        </el-table-column>

        <el-table-column property="expandBrand" label="品牌" min-width="150" :formatter="formatter">
          <template slot="header" slot-scope="scope">
            <span>品牌</span>
          </template>
          <template slot-scope="{ row, column }">
            <el-tooltip
              effect="light"
              :content="getRawData(row, column)"
              placement="top-end"
              popper-class="tooltip"
              :disabled="!getIsModify(row, column)"
            >
              <div style="height: 100%">
                <div v-if="getIsShow(column.property)" class="body">{{ row.expandBrand || '-' }}</div>
                <el-input v-else clearable v-model="row.expandBrand" placeholder="请输入品牌" />
              </div>
            </el-tooltip>
          </template>
        </el-table-column>

        <el-table-column property="expandModelNumber" label="型号" min-width="150" :formatter="formatter">
          <template slot="header" slot-scope="scope">
            <span>型号</span>
          </template>
          <template slot-scope="{ row, column }">
            <el-tooltip
              effect="light"
              :content="getRawData(row, column)"
              placement="top-end"
              popper-class="tooltip"
              :disabled="!getIsModify(row, column)"
            >
              <div style="height: 100%">
                <div v-if="getIsShow(column.property)" class="body">{{ row.expandModelNumber || '-' }}</div>
                <el-input v-else clearable v-model="row.expandModelNumber" placeholder="请输入型号" />
              </div>
            </el-tooltip>
          </template>
        </el-table-column>
      </template>
      <!-- 打印预览展示 -->
      <el-table-column property="unit" label="单位" min-width="70" :formatter="formatter">
        <template slot-scope="{ row, column }">
          <el-tooltip
            effect="light"
            :content="getRawData(row, column)"
            placement="top-end"
            popper-class="tooltip"
            :disabled="!getIsModify(row, column)"
          >
            <div style="height: 100%">
              <div v-if="getIsShow(column.property)" class="body">{{ row.unit || '-' }}</div>
              <el-input v-else clearable v-model="row.unit" placeholder="请输入单位" />
            </div>
          </el-tooltip>
        </template>
      </el-table-column>

      <el-table-column property="installQuantity" min-width="80" v-if="!isTemplate">
        <template slot="header" slot-scope="scope">
          <span v-if="!isPreview" class="star">*</span>
          <span>数量</span>
        </template>

        <template slot-scope="{ row, column }">
          <el-tooltip
            effect="light"
            :content="getRawData(row, column)"
            placement="top-end"
            popper-class="tooltip"
            :disabled="!getIsModify(row, column)"
          >
            <div style="height: 100%">
              <div class="body" v-if="getIsShow(column.property, row.type)">
                {{ ['', undefined, null].includes(row.installQuantity) ? '-' : row.installQuantity }}
              </div>
              <el-input
                v-else
                v-model.number="row.installQuantity"
                type="number"
                clearable
                placeholder="请输入数量"
                @change="onChangePrice(row)"
              />
            </div>
          </el-tooltip>
        </template>
      </el-table-column>

      <!-- 仓库出库 -->
      <el-table-column property="outStoreQuantity" min-width="80" v-if="!isTemplate">
        <template slot="header" slot-scope="scope">
          <!-- <span v-if="!isPreview" class="star">*</span> -->
          <span>仓库出库</span>
        </template>

        <template slot-scope="{ row, column }">
          <el-tooltip
            effect="light"
            :content="getRawData(row, column)"
            placement="top-end"
            popper-class="tooltip"
            :disabled="!getIsModify(row, column)"
          >
            <div style="height: 100%">
              <div class="body" v-if="getIsShow(column.property, row.type)">
                {{ ['', undefined, null].includes(row.outStoreQuantity) ? '-' : row.outStoreQuantity }}
              </div>
              <el-input
                v-else
                v-model.number="row.outStoreQuantity"
                type="number"
                clearable
                placeholder="请输入仓库出库数量"
                @change="onChangePrice(row)"
              />
            </div>
          </el-tooltip>
        </template>
      </el-table-column>
      <!-- 虚拟出库 -->
      <el-table-column property="virtualOutStoreQuantity" min-width="80" v-if="!isTemplate">
        <template slot="header" slot-scope="scope">
          <!-- <span v-if="!isPreview" class="star">*</span> -->
          <span>虚拟出库</span>
        </template>

        <template slot-scope="{ row, column }">
          <el-tooltip
            effect="light"
            :content="getRawData(row, column)"
            placement="top-end"
            popper-class="tooltip"
            :disabled="!getIsModify(row, column)"
          >
            <div style="height: 100%">
              <div class="body" v-if="getIsShow(column.property, row.type)">
                {{ ['', undefined, null].includes(row.virtualOutStoreQuantity) ? '-' : row.virtualOutStoreQuantity }}
              </div>
              <el-input
                v-else
                v-model.number="row.virtualOutStoreQuantity"
                type="number"
                clearable
                placeholder="请输入虚拟出库数量"
                @change="onChangePrice(row)"
              />
            </div>
          </el-tooltip>
        </template>
      </el-table-column>

      <el-table-column property="settleUnitPrice" min-width="110" :formatter="formatter">
        <template slot="header" slot-scope="{ row }">
          <span v-if="!isPreview" class="star">*</span>
          <span>单价（元）</span>
        </template>

        <template slot-scope="{ row, column }">
          <el-tooltip
            effect="light"
            :content="getRawData(row, column)"
            placement="top-end"
            popper-class="tooltip"
            :disabled="!getIsModify(row, column)"
          >
            <div style="height: 100%">
              <div v-if="getIsShow(column.property)" class="body">
                {{ ['', undefined, null].includes(row.settleUnitPrice) ? '-' : row.settleUnitPrice }}
              </div>
              <el-input
                v-else
                clearable
                v-model.number="row.settleUnitPrice"
                type="number"
                placeholder="请输入单价"
                @change="onChangePrice(row)"
              />
            </div>
          </el-tooltip>
        </template>
      </el-table-column>

      <el-table-column property="totalPrice" min-width="110" :formatter="formatter" v-if="!isTemplate">
        <template slot="header" slot-scope="scope">
          <span v-if="!isPreview" class="star">*</span>
          <span>合价（元）</span>
        </template>

        <template slot-scope="{ row, column }">
          <el-tooltip
            effect="light"
            :content="getRawData(row, column)"
            placement="top-end"
            popper-class="tooltip"
            :disabled="!getIsModify(row, column)"
          >
            <div class="total-orange">{{ [undefined, null, ''].includes(row.totalPrice) ? '-' : row.totalPrice }}</div>
          </el-tooltip>
        </template>
      </el-table-column>
      <!-- 调试费 -->
      <template v-if="copyInstallFeeType === 'FIX'">
        <el-table-column property="settleUnitPrice" min-width="110" :formatter="formatter">
          <template slot="header" slot-scope="{ row }">
            <span v-if="!isPreview" class="star">*</span>
            <span>定额调试费（元）</span>
          </template>

          <template slot-scope="{ row, column }">
            <el-tooltip
              effect="light"
              :content="getRawData(row, column)"
              placement="top-end"
              popper-class="tooltip"
              :disabled="!getIsModify(row, column)"
            >
              <div style="height: 100%">
                <div v-if="getIsShow(column.property)" class="body">
                  {{ ['', undefined, null].includes(row.fixedInstallFee) ? '-' : row.fixedInstallFee }}
                </div>
                <el-input
                  v-else
                  clearable
                  v-model.number="row.fixedInstallFee"
                  type="number"
                  placeholder="请输入定额调试费"
                  @change="onChangeFixedInstallFee(row)"
                />
              </div>
            </el-tooltip>
          </template>
        </el-table-column>

        <el-table-column property="totalPrice" min-width="110" :formatter="formatter" v-if="!isTemplate">
          <template slot="header" slot-scope="scope">
            <!-- <span v-if="!isPreview" class="star">*</span> -->
            <span>调试费合计（元）</span>
          </template>

          <template slot-scope="{ row, column }">
            <el-tooltip
              effect="light"
              :content="getRawData(row, column)"
              placement="top-end"
              popper-class="tooltip"
              :disabled="!getIsModify(row, column)"
            >
              <div class="total-orange">
                {{ [undefined, null, ''].includes(row.totalInstallFee) ? '-' : row.totalInstallFee }}
              </div>
            </el-tooltip>
          </template>
        </el-table-column>
      </template>
      <!-- 调试费 -->
      <el-table-column
        property="memo"
        label="备注说明"
        min-width="100"
        show-overflow-tooltip
        :formatter="formatter"
        v-if="!isTemplate"
      >
        <template slot-scope="{ row, column }">
          <el-tooltip
            effect="light"
            :content="getRawData(row, column)"
            placement="top-end"
            popper-class="tooltip"
            :disabled="!getIsModify(row, column)"
          >
            <div style="height: 100%">
              <div v-if="getIsShow(column.property)" class="body">{{ row.memo || '-' }}</div>
              <el-input v-else clearable v-model="row.memo" placeholder="请输入备注说明" />
            </div>
          </el-tooltip>
        </template>
      </el-table-column>
      <el-table-column property="provided" min-width="100">
        <template slot="header" slot-scope="scope">
          <span v-if="!isPreview" class="star">*</span>
          <span>是否甲供</span>
        </template>

        <template slot-scope="{ row, column }">
          <el-tooltip
            effect="light"
            :content="getRawData(row, column, 'radio')"
            placement="top-end"
            popper-class="tooltip"
            :disabled="!getIsModify(row, column)"
          >
            <div v-if="isPreview">{{ row.provided === 1 ? '是' : row.provided === 0 ? '否' : '--' }}</div>
            <el-radio-group v-else v-model="row.provided" :disabled="isLook || row.type == 1">
              <el-radio class="radio" :label="1">是</el-radio>
              <el-radio :label="0">否</el-radio>
            </el-radio-group>
          </el-tooltip>
        </template>
      </el-table-column>

      <el-table-column property="settled" min-width="100" v-if="!isPreview">
        <template slot="header" slot-scope="scope">
          <span v-if="!isPreview" class="star">*</span>
          <span>是否结算</span>
        </template>

        <template slot-scope="{ row, column }">
          <el-tooltip
            effect="light"
            :content="getRawData(row, column, 'radio')"
            placement="top-end"
            popper-class="tooltip"
            :disabled="!getIsModify(row, column)"
          >
            <div v-if="isPreview">{{ row.settled === 1 ? '是' : row.settled === 0 ? '否' : '--' }}</div>
            <el-radio-group v-else v-model="row.settled" :disabled="isLook" @change="onChangeSettled(row)">
              <el-radio class="radio" :label="1">是</el-radio>
              <el-radio :label="0">否</el-radio>
            </el-radio-group>
          </el-tooltip>
        </template>
      </el-table-column>

      <el-table-column property="taxed" min-width="100" v-if="!isPreview">
        <template slot="header" slot-scope="scope">
          <span v-if="!isPreview" class="star">*</span>
          <span>计税</span>
        </template>

        <template slot-scope="{ row, column }">
          <el-tooltip
            effect="light"
            :content="getRawData(row, column, 'radio')"
            placement="top-end"
            popper-class="tooltip"
            :disabled="!getIsModify(row, column)"
          >
            <div v-if="isPreview">{{ row.taxed === 1 ? '是' : row.taxed === 0 ? '否' : '--' }}</div>
            <el-radio-group v-else v-model="row.taxed" :disabled="isLook || row.isDisableTaxed">
              <el-radio class="radio" :label="1">是</el-radio>
              <el-radio :label="0">否</el-radio>
            </el-radio-group>
          </el-tooltip>
        </template>
      </el-table-column>
      <!-- 出库源 -->
      <el-table-column property="type" label="出库源" min-width="100" v-if="!isPreview">
        <template slot-scope="{ row, column }">
          <!-- 1:信息化器材 2:辅助器材 3:其他结算器材 -->
          {{ row.type | formatType }}
        </template>
      </el-table-column>
      <!-- 出库源 -->

      <el-table-column v-if="!isPreview" property="address" label="操作" min-width="100" fixed="right">
        <template slot-scope="{ row }">
          <span v-if="isLook">-</span>
          <el-button v-else :disabled="row.type == '1' && disabledInformationEdit" type="text" @click="onDelete(row)"
            >删除</el-button
          >
        </template>
      </el-table-column>
    </el-table>
    <AddEquipment
      v-if="isShowDialog"
      @onConfirm="onAddEquipmentSuccess"
      :is-show-dialog.sync="isShowDialog"
      :row="currentRow"
      :disabledEquipmentList="disabledEquipmentList"
    />
    <!-- 添加信息化设备 -->
    <add-tabs-equipment-dialog
      :disabledEquipmentList.sync="disabledInformationEquipmentData"
      :isShowDialog.sync="isShowAddTabsEquipmentDialog"
      @success="addEquipmentBack"
    />
  </div>
</template>

<script>
import TableTitle from './TableTitle.vue'
import AddTabsEquipmentDialog from '@/views/settlementCenter/components/addTabsEquipmentDialog.vue'

import Decimal from 'decimal.js'
import Api from '@/apis/system'
import { formatter } from '@/utils/util'
import { isZero } from '@/utils/num'
import mixins from './mixins'
import AddEquipment from './AddEquipment.vue'
export default {
  name: 'AllEquipments',
  components: {
    AddEquipment,
    TableTitle,
    AddTabsEquipmentDialog
  },
  mixins: [mixins],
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
    isShowToolTip: {
      type: Boolean
    },
    no0: {
      type: [String, Number],
      default: '一'
    },
    no: {
      type: [String, Number],
      default: 1.2
    },
    // 可编辑的数组 property组成的数组
    editableArr: {
      type: Array,
      default: () => []
    },
    isShowZeroRed: {
      default: true
    },
    // 是否显示标题
    isShowTitle: {
      type: Boolean,
      default: false
    },
    isDelete: {
      type: Boolean
    },
    installFeeType: {
      type: String,
      default: 'SCALE'
    },
    isTemplate: {
      type: Boolean,
      default: false
    },
    disabledInformationEdit: {
      type: Boolean,
      default: true
    }
  },
  data() {
    return {
      equipmentList: [], // 设备名称
      isShowDialog: false,
      currentRow: {}, // 当前选择
      showExpand: false, // 是否显示扩展,
      isShowAddTabsEquipmentDialog: false // 是否显示添加信息化设备
    }
  },
  filters: {
    formatType(value) {
      switch (+value) {
        case 1:
          return '信息化'
        case 2:
          return '库存'
        case 3:
          return '其他'
      }
    }
  },
  mounted() {
    this.getEquipmentList()
  },
  computed: {
    isEdit: {
      get() {
        return this.isLook
      },
      set() {
        return this.$emit('update:isLook')
      }
    },
    // 表格数据
    tableData: {
      get() {
        return this.data
      },
      set(value) {
        return this.$emit('update:data', value)
      }
    },
    disabledEquipmentList() {
      return this.tableData.map((item) => item.id || item.equipmentId).filter((item) => item)
    },
    // 禁用已经选择的信息化
    disabledInformationEquipmentData: {
      get() {
        return this.tableData.filter((item) => item.type == '1')
      },
      set(value) {
        // 给 this.tableData item.type == '1' 赋值
        const otherEquipmentData = this.tableData.filter((item) => item.type != '1')
        this.tableData = [...value, ...otherEquipmentData]
        return
      }
    },
    // 动态计算显示的编号
    displayNo() {
      const chineseToNumber = {
        一: '1',
        二: '2',
        三: '3',
        四: '4'
      }
      const baseNumber = chineseToNumber[this.no0]
      if (!baseNumber) {
        return this.no
      }
      // const no = this.no.toString()
      const subNumber = String(this.no).split('.')[1]
      return `${baseNumber}.${subNumber}`
    },
    // 复制计税方式
    copyInstallFeeType: {
      get() {
        return this.installFeeType
      },
      set(value) {
        this.$emit('update:installFeeType', value)
      }
    }
  },
  methods: {
    /**
     * 添加信息化设备
     */
    onAddInformationEquipment() {
      this.isShowAddTabsEquipmentDialog = true
    },
    /**
     * 添加信息化设备
     */
    addEquipmentBack(data) {
      data.forEach((item) => {
        item.expandName = item.name
        item.expandBrand = item.brand
        item.expandModelNumber = item.modelNumber
      })
      this.tableData = [...this.tableData, ...data]
    },
    /**
     * 点击删除
     */
    async onClose() {
      await this.$esConfirm({ content: `确定删除设备器材部分？` })
      this.$emit('delete', 'EquipmentEquipmentSection')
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
    /**
     * 如果是查看 或者 不能编辑的就处于显示状态
     * @param property
     * @returns {boolean}
     */
    getIsShow(property, type) {
      // 如果禁用编辑 并且 是信息化器材 则显示
      if (this.disabledInformationEdit && type == '1') {
        return true
      }
      return this.isLook || !this.editableArr.includes(property)
    },

    formatter,
    /**
     * 获取设备列表
     */
    async getEquipmentList() {
      const res = await Api.getDictEquipmentList({ enableStatus: true })
      this.equipmentList = res.result || []
    },
    /**
     * 选择器材名称，根据结果，
     * 填充：品牌、型号、单位、单价、甲供内容
     * 是否结算、计税默认值为是
     */
    onChange(row) {
      this.currentRow = row
      // const result = this.equipmentList.find((item) => item.name === value)
      // this.$set(row, 'brand', _.get(result, 'brand', ''))
      // this.$set(row, 'modelNumber', _.get(result, 'modelNumber', ''))
      // this.$set(row, 'unit', _.get(result, 'unit', ''))
      // this.$set(row, 'settleUnitPrice', _.get(result, 'settleUnitPrice', ''))
      // this.$set(row, 'provided', _.get(result, 'supplyMode', '').includes('甲供') ? 1 : 0)
      // this.$set(row, 'taxed', 1)
      // this.$set(row, 'settled', 1)
      // this.$set(row, 'equipmentId', result.id)
      // this.$set(row, 'name', result.name)
      // this.onChangeSettled(row)
      // // 计算总价
      // this.onChangePrice(row)
      this.isShowDialog = true
    },
    /**
     * 选择价格 计算合价
     */
    onChangePrice(row) {
      const invalidValue = [null, undefined, '']
      if (invalidValue.includes(row.settleUnitPrice) || invalidValue.includes(row.installQuantity)) {
        this.$set(row, 'totalPrice', '')
        return
      }
      // 如果settleUnitPrice不存在，直接返回
      if (!row.settleUnitPrice) {
        this.$set(row, 'totalPrice', '')
        return
      }
      this.$set(row, 'settleUnitPrice', new Decimal(row.settleUnitPrice).toFixed(2))
      // 单价和数量都有值的时候 才计算总价
      if (!invalidValue.includes(row.installQuantity) && !invalidValue.includes(row.settleUnitPrice)) {
        const total = Number(row.settleUnitPrice) * Number(row.installQuantity)
        this.$set(row, 'totalPrice', new Decimal(total).toFixed(2))
      }
      this.onChangeFixedInstallFee(row)
    },
    // 定额调试费
    onChangeFixedInstallFee(row) {
      const invalidValue = [null, undefined, '']
      if (invalidValue.includes(row.fixedInstallFee) || invalidValue.includes(row.installQuantity)) {
        this.$set(row, 'totalInstallFee', '')
        return
      }
      this.$set(row, 'fixedInstallFee', new Decimal(row.fixedInstallFee).toFixed(2))
      // 单价和数量都有值的时候 才计算总价
      if (!invalidValue.includes(row.installQuantity) && !invalidValue.includes(row.fixedInstallFee)) {
        const total = Number(row.fixedInstallFee) * Number(row.installQuantity)
        this.$set(row, 'totalInstallFee', new Decimal(total).toFixed(2))
      }
    },
    /**
     * 新增
     * 计税默认是
     * 器材类型 1:信息化器材 2:辅助器材 3:其他结算器材
     */
    onAdd() {
      this.isShowDialog = true
    },
    onAddEquipmentSuccess(data) {
      data.forEach((item) => {
        item.expandName = item.name
        item.expandBrand = item.brand
        item.expandModelNumber = item.modelNumber
      })
      this.tableData = [...this.tableData, ...data]
      this.$nextTick(() => {
        this.tableData.forEach((row) => {
          this.onChangeSettled(row)
          // 计算总价
          this.onChangePrice(row)
        })
      })
    },
    /**
     * 表格设置类
     * @param column
     * @param row
     * @returns {string}
     */
    tableCellClassName({ column, row }) {
      const isInclude = [
        'name',
        'brand',
        'modelNumber',
        'unit',
        'settleUnitPrice',
        'installQuantity',
        'memo',
        'expandName',
        'expandBrand',
        'expandModelNumber'
      ].includes(column.property)
      if (isInclude) {
        if (this.isShowZeroRed) {
          if (isZero(row.totalPrice)) {
            return 'cell-parent-container red'
          }
          // 判断是否修改过原始值
          if (this.getIsModify(row, column)) {
            return 'cell-parent-container orange'
          }
          return 'cell-parent-container'
        }
        return 'cell-parent-container'
      }
      if (this.isShowZeroRed) {
        if (isZero(row.totalPrice)) {
          return 'red'
        }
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
      console.log(this.tableData)
      // this.$emit('delete', 'InventoryOtherEquipmentInfo')
    },
    /**
     * 选择不结算，后面计税就变成不计税并不可编辑
     */
    onChangeSettled(row) {
      if (!row.settled) {
        this.$set(row, 'taxed', 0)
        // 设置禁用计税
        this.$set(row, 'isDisableTaxed', true)
      } else {
        this.$set(row, 'isDisableTaxed', false)
      }
    },
    onEdit() {
      this.isEdit = false
    }
  }
}
</script>

<style scoped lang="scss">
.inventory-other-equipment-info {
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
<style lang="scss" scoped>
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
  .right-text {
    font-family: PingFang-Regular;
    margin-right: 8px;
    color: #676767;
    font-size: 12px;
  }
}
.expand-row {
  color: #317dff;
}
/deep/.el-radio {
  font-weight: 400;
}
</style>
