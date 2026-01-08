<template>
  <div class="elf-table-box">
    <el-table
      v-loading="loading"
      @selection-change="handleSelectionChange"
      @row-click="rowClick"
      :data="data"
      ref="elfTable"
      :size="tableSize"
      class="table"
      :rowKey="rowKey"
      :tree-props="treeProps"
      :header-row-class-name="boldHead ? 'bold-head' : ''"
      :span-method="spanMethod"
      :cell-style="columnHeight"
      header-cell-class-name="grayHeader"
      border
    >
      <slot></slot>
      <el-table-column fixed type="selection" width="50" v-if="selection" :selectable="columnSelectable" />
      <el-table-column fixed width="80" :label="serialLabel" v-if="isSort">
        <template slot-scope="scope">{{ (pageNo - 1) * pageSize + scope.$index + 1 }}</template>
      </el-table-column>
      <template v-if="settingHeader && !(filterColumnNewRules && filterColumnNewRules.length > 0)">
        <el-table-column label>
          <template>
            <div></div>
          </template>
        </el-table-column>
      </template>
      <template v-for="(column, index) in columnNewRules">
        <el-table-column
          v-if="column.headerSlot"
          :key="index"
          :fixed="column.fixed"
          :label="column.label"
          :class-name="targetValue(column.className)"
          :show-overflow-tooltip="column.showOverflowTooltip"
          min-width="60px"
          :prop="column.prop"
          :align="align"
          width="60px"
        >
          <template slot="header" slot-scope="scope">
            <el-dropdown trigger="click">
              <span class="el-dropdown-link">
                <i class="el-icon-setting" style="font-size: 22px; cursor: pointer"></i>
              </span>
              <el-dropdown-menu slot="dropdown">
                <div class="setting">
                  <div class="header">表头设置</div>
                  <div class="content">
                    <el-checkbox v-model="selectAll" @change="setAllColumnShow">
                      <span class="selectAllWord">全选</span>
                    </el-checkbox>
                    <draggable
                      v-model="columnNewRules"
                      chosenClass="chosen"
                      forceFallback="true"
                      group="people"
                      animation="200"
                      @end="headerChange"
                      :delay="1"
                      :fallbackTolerance="3"
                    >
                      <transition-group>
                        <div
                          v-for="(item, index) in columnNewRules.filter((x) => {
                            return x.label != '操作' && x.prop != 'operations'
                          })"
                          :key="item.prop"
                          v-if="!['settingHeader'].includes(item.prop) && !item.disabeldSetHeader"
                          class="columnNewRules--item"
                        >
                          <div class="fc">
                            <el-checkbox
                              :disabled="item.disabeldSetHeader"
                              v-model="item.showHeader"
                              @change="headerChange"
                            >
                              <span class="item--label">{{ item.label }}</span>
                            </el-checkbox>
                          </div>
                        </div>
                      </transition-group>
                    </draggable>
                  </div>
                </div>
              </el-dropdown-menu>
            </el-dropdown>
          </template>
        </el-table-column>
        <template v-else-if="settingHeader && !column.showHeader"></template>
        <!-- 时间 时分 -->
        <el-table-column
          v-else-if="column.timeFormatHm"
          :fixed="column.fixed"
          :label="column.label"
          :class-name="targetValue(column.className)"
          :show-overflow-tooltip="column.showOverflowTooltip"
          :min-width="column.width"
          :prop="column.prop"
          :align="align"
          :width="column.normalWidth || ''"
        >
          <template slot-scope="{ row }">{{ row[column.prop] ? timeFormatHm(row[column.prop]) : '--' }}</template>
        </el-table-column>
        <!-- 时间 年月日 -->
        <el-table-column
          v-else-if="column.timeFormat"
          :fixed="column.fixed"
          :label="column.label"
          :class-name="targetValue(column.className)"
          :show-overflow-tooltip="column.showOverflowTooltip"
          :min-width="column.width"
          :prop="column.prop"
          :align="align"
          :width="column.normalWidth || ''"
        >
          <template slot-scope="{ row }">{{ row[column.prop] ? timeFormat(row[column.prop]) : '--' }}</template>
        </el-table-column>
        <!-- slot和render -->
        <el-table-column
          v-else-if="column.render || column.slot"
          :key="index"
          :fixed="column.fixed"
          :label="column.label"
          :class-name="targetValue(column.className)"
          :show-overflow-tooltip="column.showOverflowTooltip"
          :min-width="column.width"
          :prop="column.prop"
          :align="align"
          :width="column.normalWidth || ''"
        >
          <template slot-scope="scope">
            <!-- slot column -->
            <template v-if="column.slot">
              <slot
                :name="column.prop"
                :row="scope.row"
                :column="scope.column"
                :cell="getTargetVal(scope.row, column)"
                :index="scope.$index"
              ></slot>
            </template>
            <!--  render -->
            <template v-else>{{ column.render(getTargetVal(scope.row, column), scope.row) }}</template>
          </template>
        </el-table-column>
        <el-table-column
          :width="column.normalWidth || ''"
          :show-overflow-tooltip="column.showOverflowTooltip"
          v-else
          :key="index"
          :fixed="column.fixed"
          :label="column.label"
          :class-name="targetValue(column.className)"
          :min-width="column.width || '80px'"
          :prop="column.prop"
          :align="align"
          :style="columnHeight"
        >
          <template slot-scope="scope">{{ getTargetVal(scope.row, column) }}</template>
        </el-table-column>
      </template>
    </el-table>
  </div>
</template>

<script>
import Utils from './../../utils'
import draggable from 'vuedraggable'
import ApiOrder from '@/apis/order.js'
export default {
  name: 'elfTable',
  components: { draggable },
  props: {
    selection: Boolean, //是否有个批量选中
    selectionMode: {
      type: String,
      default: 'multiple',
      validator: (val) => ['single', 'multiple'].includes(val)
    },
    selectable: [Boolean, Function],
    columnRules: {
      required: true,
      type: Array
      //1.label require  2.prop require 3.render 规则 4.fixed  5.className 6.export=true 7.exportRule 8.width 9.path: 该值的路径地址
    },
    rowKey: String,
    treeProps: {
      type: Object,
      default: () => {}
    },
    tableSize: {
      type: String,
      default: 'large'
    },
    data: {
      type: Array,
      required: true
    },
    loading: Boolean,
    align: {
      type: String,
      default: 'center'
    },
    boldHead: Boolean,
    headCellClassName: {
      type: String,
      default: ''
    },
    minWidth: String,
    pageNo: {
      type: Number,
      default: 1 //默认1 方便不传这两个参数的时候 页面 一直是  1 2 3 4 5 ...
    },
    serialLabel: {
      type: String,
      default: '序号'
    },
    isSort: Boolean,
    pageSize: {
      type: Number,
      default: 10
    },
    spanMethod: Function,
    settingHeader: Boolean,
    defaultDisplay: {
      type: String,
      default: 'orderNo'
    }
  },
  data() {
    return {
      headerSettingShow: false,
      columnNewRules: [],
      storageKey: '',
      selectAll: false,
      selectionAdjusting: false
    }
  },
  computed: {
    columnSelectable() {
      return typeof this.selectable === 'function' ? this.selectable : undefined
    },
    columnHeight() {
      if (this.tableSize === 'large') {
        return { height: '52px' }
      }
      return { height: '40px', width: '0' }
    },
    filterColumnNewRules() {
      return this.columnNewRules.filter((x) => {
        return x.prop != 'settingHeader' && x.prop != 'operations' && x.showHeader
      })
    },
    // 获取当前页面的key
    key() {
      const routeList = this.$route.path.split('/')
      return routeList[routeList.length - 1] + '-columnRules'
    }
  },
  watch: {
    // 监听表格头是否显示
    columnNewRules: {
      handler(val) {
        val.forEach((x) => {
          if (x.prop === this.defaultDisplay) {
            // 默认显示
            x.showHeader = true
            x.disabeldSetHeader = true
          }
        })
      },
      deep: true,
      immediated: true
    }
  },
  mounted() {
    this.getColumnSetCache()
  },
  activated() {
    // this.getColumnSetCache()
  },
  methods: {
    setAllColumnShow(val) {
      this.columnNewRules.forEach((x) => {
        if (x.prop != 'settingHeader' && x.prop != 'operations') {
          x.showHeader = val
        }
        // 单号不隐藏
        if (x.prop === this.defaultDisplay) {
          x.showHeader = true
        }
      })
      ApiOrder.setTableHeader({
        tableName: this.key,
        headers: JSON.stringify(this.columnNewRules)
      })
    },
    targetValue: Utils.targetValue,
    handleSelectionChange(section) {
      if (this.selectionAdjusting) {
        // 忽略由内部强制同步触发的 selection-change 事件
        this.selectionAdjusting = false
        return
      }
      if (this.selection && this.selectionMode === 'single' && section.length > 1) {
        const latest = section[section.length - 1]
        this.selectionAdjusting = true
        this.$nextTick(() => {
          const tableRef = this.$refs['elfTable']
          if (tableRef) {
            tableRef.clearSelection()
            if (latest) {
              tableRef.toggleRowSelection(latest, true)
            }
          }
          this.$emit('selection-change', latest ? [latest] : [])
          this.$nextTick(() => {
            this.selectionAdjusting = false
          })
        })
        return
      }
      this.$emit('selection-change', section)
    },
    //提供给外部使用的方法
    toggleRowSelection(row, select = true) {
      this.$refs['elfTable'].toggleRowSelection(row, select)
    },
    rowClick(row, column, event) {
      this.$emit('rowClick', row, column, event)
    },
    getTargetVal(row, rule) {
      if (!rule.path) {
        if (row[rule.prop] === null) {
          return '--'
        } else if (row[rule.prop] === undefined) {
          return '--'
        } else if (row[rule.prop] === '') {
          return '--'
        }
        return row[rule.prop]
      }
      let paths = rule.path.split('.')
      let process = row
      paths.forEach((key) => {
        if (!process) {
          return
        }
        process = process[key]
      })
      return process || '--'
    },
    /// **************************** 表头设置相关方法 ****************************
    // 根据接口获取缓存在radis的表头数据
    compareArrays(arr1, arr2, key1, key2) {
      if (arr1.length !== arr2.length) {
        return false
      }
      for (let i = 0; i < arr1.length; i++) {
        const obj1 = arr1[i]
        const count = arr2.filter((item) => obj1[key1] == item[key1] && obj1[key2] == item[key2]).length
        if (count != 1) {
          return false
        }
      }
      return true
    },
    getShowHeaderStatus(item, parseRules) {
      let obj = parseRules.find((x) => {
        return x.prop == item.prop
      })
      if (obj) {
        return obj.showHeader
      }
      return false
    },
    // 获取服务器缓存表头规则
    async getColumnSetCache() {
      // ApiOrder.setTableHeader({
      //   tableName: this.key,
      //   headers: null
      // })
      // return
      if (this.settingHeader) {
        try {
          // 从API获取表格头部信息，根据tableName参数查询
          const _rules = await ApiOrder.getTableHeader({ tableName: this.key })
          // 解析获取到的规则，如果为空则初始化为空数组
          const parsedRules = _rules ? JSON.parse(_rules) : []
          // 使用解析后的规则和当前的列规则获取新的列规则
          this.columnNewRules = this.getDefaultColumnRules(parsedRules, this.columnRules)
          // 如果没有获取到规则，则将新的列规则保存到API
          if (!_rules) {
            await ApiOrder.setTableHeader({
              tableName: this.key,
              headers: JSON.stringify(this.columnNewRules)
            })
          }
        } catch (error) {
          console.error('Error in getColumnSetCache:', error)
          // 可以在这里添加更多的错误处理逻辑，例如显示错误提示给用户
        }
      } else {
        this.columnNewRules = this.columnRules
      }

      this.judgeIsAllChecked()
    },

    // 提取公共方法来合并列规则
    mergeColumnRules(parsedRules = [], columnRules) {
      const uniqueDataMap = new Map()
      parsedRules.forEach((item) => {
        if (!uniqueDataMap.has(item.prop)) {
          uniqueDataMap.set(item.prop, item)
        }
      })
      columnRules.forEach((x) => {
        x.showHeader = true // 默认显示
        if (!uniqueDataMap.has(x.prop)) {
          uniqueDataMap.set(x.prop, x)
        }
      })
      return Array.from(uniqueDataMap.values())
    },

    // 提取公共方法来获取默认列规则
    getDefaultColumnRules(parsedRules = [], columnRules) {
      const defaultRules = [...columnRules]
      defaultRules.push({ prop: 'settingHeader', headerSlot: true, width: 60, align: 'center', fixed: 'right' })
      return this.mergeColumnRules(parsedRules, defaultRules)
    },

    async headerChange() {
      this.columnNewRules = this.$copyDeep(this.columnNewRules)
      ApiOrder.setTableHeader({
        tableName: this.key,
        headers: JSON.stringify(this.columnNewRules)
      })
      this.judgeIsAllChecked()
    },
    judgeIsAllChecked() {
      let noChecked = this.columnNewRules
        .filter((x) => {
          return x.prop != 'settingHeader'
        })
        .find((x) => {
          return !x.showHeader
        })
      if (noChecked) {
        this.selectAll = false
      } else {
        this.selectAll = true
      }
    },
    resetColumnNewRules(a) {
      const _settingHeader = this.columnNewRules[this.columnNewRules.length - 1]
      this.columnNewRules.pop()
      this.columnNewRules.push(a)
      this.columnNewRules.push(_settingHeader)
    },
    /// **************************** end ****************************
    timeFormat(val) {
      return Utils.timeFormat(val, 'YYYY-MM-DD')
    },
    timeFormatHm(val) {
      return Utils.timeFormat(val, 'YYYY-MM-DD HH:mm')
    }
  }
}
</script>

<style lang="scss">
/deep/.table {
  width: 100%;

  thead .bold-head th {
    background-color: #f1f3fb !important;
    color: #333;
  }
}
</style>
<style lang="scss">
.elf-table-box {
  width: 100%;
  overflow: auto;
}

.el-dropdown-menu {
  padding-top: 0;
}

.setting {
  max-height: 300px;
  width: 240px;

  .header {
    height: 50px;
    line-height: 50px;
    border-bottom: 1px solid #e6eaef;
    font-family: PingFangSC-Medium;
    font-size: 16px;
    color: rgba(0, 0, 0, 0.9);
    text-align: left;
    font-style: normal;
    padding-left: 16px;
  }

  .content {
    padding: 10px 20px;
    overflow-y: auto;
    max-height: 250px;
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', 'PingFang SC', 'Noto Sans',
      'Noto Sans CJK SC', 'Microsoft YaHei', '\\5FAE软雅黑', sans-serif;

    .settting-title {
      padding: 5px 15px;
      font-weight: bold;
      font-size: 14px;
    }

    .setting-item {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 5px 20px;
      padding-left: 15px;

      .etting-item-label {
        font-size: 14px;
        color: #292929;
      }

      .el-icon-s-grid {
        color: #e2e2e2;
        margin-right: 5px;
      }
    }
  }
}

.headerSettingDialog {
  border-radius: 5px;

  .el-dialog__header {
    padding: 10px;
    border-bottom: 1px solid #eeeeee;

    .el-dialog__title {
      color: #292929;
      font-size: 16px;
      font-family: PingFangSC-Medium;
      height: 22px;
      letter-spacing: 0;
      line-height: 22px;
    }

    .el-dialog__headerbtn {
      top: 13px;
    }
  }

  .el-dialog__body {
    padding: 8px;

    ::-webkit-scrollbar {
      display: none;
    }
  }
}

.fc {
  display: flex;
  align-items: center;
}

.selectAllWord {
  font-family: PingFangSC-Medium;
  font-size: 14px;
  color: rgba(0, 0, 0, 0.9);
  line-height: 20px;
  text-align: left;
  font-style: normal;
}

.columnNewRules--item {
  margin-top: 4px;

  .item--label {
    font-family: PingFangSC-Regular, PingFang SC;
    font-weight: 400;
    font-size: 12px;
    color: rgba(51, 51, 51, 0.9);
    line-height: 17px;
    text-align: left;
    font-style: normal;
  }
}
</style>
