<!--  点击弹框  -->
<template>
  <el-dialog
    class="add-equipment"
    title="选择器材"
    :visible.sync="isShow"
    width="1100px"
    modal-append-to-body
    custom-class="contentSettingDialog"
  >
    <div class="mb16">
      <span>已选：</span>
      <el-tag
        :key="tag.identity"
        @close="handleClose(tag.identity || tag.equipmentId)"
        :disable-transitions="true"
        v-for="tag in filteredSelectProductList"
        closable
        class="mr8 mb8"
      >
        <span>{{ tag.identity || tag.equipmentId }}</span>
      </el-tag>
    </div>
    <div class="flex-space-between" style="height: 400px">
      <div class="box-container mr8" style="height: 400px">
        <div
          :class="{ active: index === currentIndex }"
          class="tab-item flex-center"
          :key="item.equipmentCategoryName"
          v-for="(item, index) in equipmentTypeList"
          @click="onClickTab(item.equipmentCategoryName, index)"
        >
          {{ item.equipmentCategoryName }}
        </div>
      </div>
      <div style="flex: 1; height: 100%">
        <div class="mb8">
          <el-input
            class="mr8"
            size="small"
            style="width: 200px; height: 32px"
            placeholder="请输入器材名称"
            clearable
            v-model="params.equipmentName"
          />
          <el-input
            class="mr8"
            size="small"
            style="width: 200px; height: 32px"
            placeholder="请输入器材型号"
            clearable
            v-model="params.modelNumber"
          />
          <el-input
            class="mr8"
            size="small"
            style="width: 200px; height: 32px"
            placeholder="请输入品牌"
            clearable
            v-model="params.brand"
          />
          <el-button class="mr8" size="small" type="primary" @click="onSearch">查询</el-button>
        </div>
        <el-table
          ref="multipleTable"
          :data="equipmentList"
          style="width: 100%"
          height="300"
          @select="onSelect"
          @select-all="onSelect"
          selection
          v-loading="loading"
          element-loading-text="加载中..."
        >
          <el-table-column type="selection" :selectable="selectable" width="55" />
          <el-table-column label="器材名称" min-width="100" show-overflow-tooltip>
            <template slot-scope="{ row }">{{ row.equipmentName || '--' }}</template>
          </el-table-column>
          <el-table-column label="器材型号" min-width="100" show-overflow-tooltip>
            <template slot-scope="{ row }">{{ row.modelNumber || '--' }}</template>
          </el-table-column>
          <el-table-column label="器材类别" min-width="100" show-overflow-tooltip>
            <template slot-scope="{ row }">{{ row.equipmentCategory || '--' }}</template>
          </el-table-column>
          <el-table-column label="单位" min-width="100" show-overflow-tooltip>
            <template slot-scope="{ row }">{{ row.measureUnit || '--' }}</template>
          </el-table-column>
          <el-table-column label="品牌厂商" min-width="100" show-overflow-tooltip>
            <template slot-scope="{ row }">{{ row.brand || '--' }}</template>
          </el-table-column>

          <el-table-column show-overflow-tooltip label="备注" min-width="150">
            <template slot-scope="{ row }">{{ row.memo || '--' }}</template>
          </el-table-column>
        </el-table>
        <Pagination
          :total="total"
          :pageSizes="[10, 50, 100, 200, 500]"
          :pageNo.sync="params.pageNo"
          :pageSize.sync="params.pageSize"
          @pageChange="onPageChange"
        />
      </div>
    </div>

    <template #footer>
      <el-button @click="onCancel" size="small">取消</el-button>
      <el-button type="primary" size="small" @click="onConfirm">确定</el-button>
    </template>
  </el-dialog>
</template>

<script>
import ApiOrder from '@/apis/order'
import Pagination from '@/components/pagination/contentSettingStyle'
import _ from 'lodash'
import Decimal from 'decimal.js'
export default {
  name: 'AddEquipment',
  components: {
    Pagination
  },
  data() {
    return {
      equipmentList: [], // 设备名称
      equipmentTypeList: [], // 设备类型
      params: {
        name: '', // 器材名称搜索
        pageNo: 1,
        pageSize: 10,
        equipmentCategory: ''
      },
      loading: false, // 添加 loading 状态
      total: 0,
      currentIndex: 0, // 默认选择第一个
      selectedEquipments: [], // 存储所有已选择的完整设备数据
      allEquipmentList: [] // 所有设备
    }
  },
  props: {
    isShowDialog: {
      type: Boolean
    },
    // 禁用的器材
    disabledEquipmentList: {
      type: Array
    },
    // 仓库id
    warehouseId: {
      type: String,
      default: ''
    },
    // 合作方id
    tenantId: {
      type: String,
      default: ''
    }
  },
  computed: {
    isShow: {
      get() {
        return this.isShowDialog
      },
      set(value) {
        this.$emit('update:isShowDialog', value)
      }
    },
    filteredSelectProductList() {
      return [...this.disabledEquipmentList, ...this.selectedEquipments]
    }
  },
  watch: {
    // 监听 isShowDialog 的变化
    isShow(newVal) {
      this.$nextTick(() => {
        if (newVal && this.$refs.multipleTable) {
          this.selectedEquipments = []
          this.$refs.multipleTable.clearSelection()
          // console.log(this.selectedEquipments)
          this.getEquipmentTypeList()
          // this.setTableSelection()
        }
      })
    }
  },
  async mounted() {
    await this.getEquipmentTypeList()
  },
  methods: {
    onPageChange() {
      this.getEquipmentList()
    },
    /**
     * 设置表格选中状态
     */
    setTableSelection() {
      if (!this.$refs.multipleTable) return

      this.$refs.multipleTable.clearSelection()
      // 找出当前分类下已选择的设备
      let selectedRows = this.equipmentList.filter((item) =>
        this.selectedEquipments.some((selected) => {
          const selectedId = selected.equipmentId || selected.identity
          const itemId = item.identity
          return selectedId === itemId
        })
      )
      // 恢复选中状态
      selectedRows.forEach((row) => {
        this.$refs.multipleTable.toggleRowSelection(row, true)
      })
    },

    /**
     * 点击tab
     */
    async onClickTab(id, index) {
      if (id === '全部') {
        this.$set(this.params, 'equipmentCategory', '')
      } else {
        this.$set(this.params, 'equipmentCategory', id)
      }
      this.currentIndex = index
      await this.getEquipmentList()
    },

    /**
     * 获取设备类型
     * @returns {Promise<void>}
     */
    async getEquipmentTypeList() {
      const res = await ApiOrder.getInformatizationEquipmentCategoryListAPI()
      this.equipmentTypeList = res.result || []
      this.equipmentTypeList.unshift({ equipmentCategoryName: '全部', equipmentCategory: '' })
      this.getEquipmentList()
    },
    /**
     * 获取设备列表
     */
    async getEquipmentList() {
      try {
        this.loading = true
        const res = await ApiOrder.getInformatizationEquipmentPage({
          ...this.params,
          queryAllFlag: true
        })
        this.equipmentList = res.result || []
        if (!this.allEquipmentList.length) {
          this.allEquipmentList = this.equipmentList
        }
        this.total = res.total || 0
        this.$nextTick(() => {
          this.setTableSelection()
        })
      } finally {
        this.loading = false
      }
    },
    /**
     * 点击查询
     */
    onSearch() {
      this.params.pageNo = 1
      this.getEquipmentList()
    },
    /**
     * 点击确定
     */
    onConfirm() {
      try {
        const cloneData = _.cloneDeep(this.selectedEquipments)

        const data = cloneData.map((item) => ({
          brand: _.get(item, 'brand', ''),
          modelNumber: _.get(item, 'modelNumber', ''),
          unit: _.get(item, 'measureUnit', ''),
          settleUnitPrice: new Decimal(_.get(item, 'quotationPrice', 0)).toFixed(2),
          totalPrice: new Decimal(_.get(item, 'quotationPrice', 0)).toFixed(2),
          provided: 0,
          name: _.get(item, 'equipmentName', ''),
          equipmentId: _.get(item, 'identity', ''),
          taxed: 1,
          type: 1, // 其他结算器材
          settled: 1, // 是否结算
          installQuantity: 1, // 数量为1
          sortNumber: Math.random() * 1000 // 序号
        }))
        console.log({ data })
        this.$emit('success', data)
        this.onCancel()
      } catch (error) {
        console.log(error)
      }
    },
    /**
     * 手动选择复选框
     * @param selection 当前选中的所有行
     * @param row 当前选中/取消的行
     */
    onSelect(selection) {
      // 获取当前分类ID
      const currentGroupId = this.params.equipmentCategory

      // 1. 保留其他分类已选择的设备和不同类型（库存/协同）的设备
      const otherSelected = this.selectedEquipments.filter((item) =>
        currentGroupId ? item.equipmentCategory !== currentGroupId : false
      )

      // 2. 将当前分类新选择的设备添加到列表中
      const currentSelection = selection
        .filter((item) => !otherSelected.some((selected) => selected.identity === item.identity))
        .map((item) => ({
          ...item
        }))

      // 3. 合并所有选择
      this.selectedEquipments = [...otherSelected, ...currentSelection]
    },
    /**
     * 点击取消
     */
    onCancel() {
      this.isShow = false
    },
    /**
     * 点击删除tag
     * @param tag
     */
    handleClose(tag) {
      // 从已选列表中移除该设备
      const filteredSelectProductList = this.filteredSelectProductList.filter((item) => {
        if (item.equipmentId) {
          return item.equipmentId !== tag
        }
        return item.identity !== tag
      })

      // 更新表格选中状态
      this.$nextTick(() => {
        const row = this.equipmentList.find((item) => item.identity === tag)
        if (row) {
          this.$refs.multipleTable.toggleRowSelection(row, false)
        }
      })
      this.$emit('update:disabledEquipmentList', filteredSelectProductList)
    },
    selectable(row) {
      return !this.disabledEquipmentList.find((item) => {
        return item.equipmentId == row.identity
      })
    }
  }
}
</script>

<style scoped lang="scss">
.add-equipment {
  .box-container {
    height: 400px;
    min-width: 200px;
    overflow-y: auto;
    border-right: 1px solid #cccccc;
  }
  .tab-item {
    margin-bottom: 8px;
    height: 32px;
    cursor: pointer;
  }
  .active {
    background-color: #f2f5fe;
  }
}
</style>
