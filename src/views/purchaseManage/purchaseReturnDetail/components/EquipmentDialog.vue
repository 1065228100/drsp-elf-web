<!-- 采购单器材选择弹窗 -->
<template>
  <el-dialog
    class="add-equipment"
    :title="showTitle"
    :visible.sync="isShow"
    width="80%"
    modal-append-to-body
    custom-class="contentSettingDialog"
    :close-on-click-modal="false"
    :close-on-press-escape="false"
  >
    <div class="flex-start" style="align-items: flex-start">
      <!-- 左侧分类 -->
      <div class="box-container mr8" style="height: 640px">
        <div
          :class="{ active: index === currentIndex }"
          class="tab-item flex-center"
          :key="item.groupId"
          v-for="(item, index) in equipmentTypeList"
          @click="onClickTab(item.groupId, index)"
        >
          {{ item.groupName }}
        </div>
      </div>

      <!-- 右侧表格 -->
      <div class="table-wrapper">
        <!-- 搜索 -->
        <el-form :inline="true" :model="params" class="demo-form-inline" size="mini">
          <el-form-item>
            <el-input clearable disabled v-model="supplierName" placeholder="供应商名称"></el-input>
          </el-form-item>
          <el-form-item>
            <el-input clearable v-model="params.equipmentName" placeholder="请输入货品名称"></el-input>
          </el-form-item>
          <el-form-item>
            <el-input clearable v-model="params.modelNumber" placeholder="请输入型号"></el-input>
          </el-form-item>
          <el-form-item>
            <el-input clearable v-model="params.brand" placeholder="请输入品牌"></el-input>
          </el-form-item>
          <!-- <el-form-item>
            <el-input clearable v-model="params.projectName" placeholder="请输入项目名称"></el-input>
          </el-form-item> -->
          <el-form-item>
            <el-button type="primary" @click="onSearch">查询</el-button>
            <el-button @click="onReset">重置</el-button>
          </el-form-item>
        </el-form>
        <div class="table-container">
          <!-- 表格 -->
          <el-table
            ref="multipleTable"
            :data="equipmentList"
            @select="onSelect"
            @select-all="onSelectAll"
            v-loading="loading"
            element-loading-text="加载中..."
          >
            <el-table-column type="selection" :selectable="selectable" fixed="left" width="55" />
            <el-table-column label="货品类型" min-width="100" show-overflow-tooltip>
              <template slot-scope="{ row }">{{ row.groupName || '--' }}</template>
            </el-table-column>
            <el-table-column label="货品名称" min-width="100" show-overflow-tooltip>
              <template slot-scope="{ row }">{{ row.equipmentName || '--' }}</template>
            </el-table-column>
            <el-table-column label="货品型号" min-width="100" show-overflow-tooltip>
              <template slot-scope="{ row }">{{ row.modelNumber || '--' }}</template>
            </el-table-column>
            <el-table-column label="货品品牌" min-width="100" show-overflow-tooltip>
              <template slot-scope="{ row }">{{ row.brand || '--' }}</template>
            </el-table-column>
            <el-table-column label="单位" min-width="100" show-overflow-tooltip>
              <template slot-scope="{ row }">{{ row.unit || '--' }}</template>
            </el-table-column>
            <el-table-column label="单价" min-width="100" show-overflow-tooltip>
              <template slot-scope="{ row }">{{ row.purchaseUnitPrice || '--' }}</template>
            </el-table-column>
            <el-table-column label="是否有序列号" min-width="120" show-overflow-tooltip>
              <template slot-scope="{ row }">
                {{ row.serialFlag ? '是' : '否' }}
              </template>
            </el-table-column>
            <el-table-column label="序列号" min-width="150" show-overflow-tooltip>
              <template slot-scope="{ row }">{{ row.serialNumber || '--' }}</template>
            </el-table-column>
            <el-table-column label="库存数量" min-width="100" show-overflow-tooltip>
              <template slot-scope="{ row }">{{ row.canUsedQuantity || 0 }}</template>
            </el-table-column>
            <el-table-column label="待勾稽数量" min-width="100" show-overflow-tooltip v-if="type === 'check'">
              <template slot-scope="{ row }">{{ row.canCheckQuantity || 0 }}</template>
            </el-table-column>
            <el-table-column label="单价" min-width="100" show-overflow-tooltip>
              <template slot-scope="{ row }">{{ row.purchaseUnitPrice || 0 }}</template>
            </el-table-column>
            <el-table-column label="采购单编号" min-width="100" show-overflow-tooltip>
              <template slot-scope="{ row }">{{ row.purchaseFormCode || '--' }}</template>
            </el-table-column>
            <el-table-column label="入库单编号" min-width="200" show-overflow-tooltip>
              <template slot-scope="{ row }">{{ row.storeFormCode || '--' }}</template>
            </el-table-column>
          </el-table>

          <!-- 分页 -->
          <Pagination
            style="width: 95%"
            :total="total"
            :pageNo.sync="params.pageNo"
            :pageSize.sync="params.pageSize"
            @pageChange="onPageChange"
          />
        </div>
      </div>
    </div>

    <!-- 底部按钮 -->
    <template #footer>
      <el-button @click="onCancel" size="small">取消</el-button>
      <el-button type="primary" size="small" @click="onConfirm">确定</el-button>
    </template>

    <!-- 图片预览 -->
    <el-image-viewer v-if="showViewer" :on-close="() => (showViewer = false)" :url-list="showImgList" />
  </el-dialog>
</template>

<script>
import Api from '@/apis/system'
import Pagination from '@/components/pagination/contentSettingStyle'
import _ from 'lodash'
import { equipmentStorePage, equipmentStoreStatPage } from '@/apis/settlementCenter'

export default {
  name: 'AddEquipment',
  components: {
    Pagination,
    'el-image-viewer': () => import('element-ui/packages/image/src/image-viewer')
  },
  props: {
    isShowDialog: Boolean,
    disabledEquipmentList: {
      type: Array,
      default: () => []
    },
    title: {
      type: String,
      default: ''
    },
    type: {
      type: String,
      default: 'back'
    },
    supplierId: {
      type: String,
      default: ''
    },
    supplierName: {
      type: String,
      default: ''
    },
    warehouseId: {
      type: String,
      default: ''
    }
  },
  data() {
    return {
      equipmentList: [],
      equipmentTypeList: [],
      params: {
        name: '',
        modelNumber: '',
        brand: '',
        projectName: '',
        pageNo: 1,
        pageSize: 10,
        groupId: ''
      },
      loading: false,
      total: 0,
      currentIndex: 0,
      selectedEquipments: [], // 全局存储已选（不包含禁用器材）
      showViewer: false,
      showImgList: []
    }
  },
  computed: {
    showTitle() {
      return this.title || '选择器材'
    },
    isShow: {
      get() {
        return this.isShowDialog
      },
      set(value) {
        this.$emit('update:isShowDialog', value)
      }
    }
  },
  watch: {
    isShow(newVal) {
      if (newVal) {
        this.$nextTick(() => {
          // 弹窗打开时，初始化 selectedEquipments 为禁用器材（不可选），清空上次用户选择
          this.selectedEquipments = [...this.disabledEquipmentList]
          this.getEquipmentTypeList()
        })
      }
    }
  },
  async mounted() {
    // await this.getEquipmentTypeList()
  },
  methods: {
    async onPageChange() {
      this.getEquipmentList()
    },
    handlePreview(row) {
      this.showImgList = [row.previewUrl]
      this.showViewer = true
    },
    async onReset() {
      this.params = {
        ...this.params,
        name: '',
        modelNumber: '',
        brand: '',
        projectName: ''
      }
      await this.getEquipmentList()
      this.setTableSelection()
    },
    setTableSelection() {
      if (!this.$refs.multipleTable) return
      this.$refs.multipleTable.clearSelection()

      // 回显当前页可选的已选器材（排除禁用器材）
      const disabledIds = this.disabledEquipmentList.map((item) => item.equipmentId)
      const selectableRows = this.equipmentList.filter(
        (item) =>
          this.selectedEquipments.some((selected) => selected.equipmentId === item.equipmentId) &&
          !disabledIds.includes(item.equipmentId)
      )

      selectableRows.forEach((row) => {
        this.$refs.multipleTable.toggleRowSelection(row, true)
      })
    },
    async onClickTab(id, index) {
      this.params.groupId = id
      this.currentIndex = index
      await this.getEquipmentList()
      this.$nextTick(() => this.setTableSelection())
    },
    async getEquipmentTypeList() {
      const res = await Api.getEquipmentGroupList({})
      this.equipmentTypeList = res.result || []
      this.equipmentTypeList.unshift({ groupName: '全部', groupId: '' })
      this.getEquipmentList()
    },
    async getEquipmentList() {
      try {
        this.loading = true
        const res =
          this.type === 'check'
            ? await equipmentStoreStatPage({ ...this.params, supplierId: this.supplierId }) // 勾稽货品查询
            : await equipmentStorePage({ ...this.params, supplierId: this.supplierId, warehouseId: this.warehouseId }) // 退货
        this.equipmentList = res.result || []
        this.total = res.total || 0
        this.$nextTick(() => this.setTableSelection())
      } finally {
        this.loading = false
      }
    },
    onSearch() {
      this.params.pageNo = 1
      this.getEquipmentList()
    },
    onConfirm() {
      const cloneData = _.cloneDeep(this.selectedEquipments)
      const data = cloneData.map((item) => ({ ...item, settled: true }))
      this.$emit('success', data)
      this.onCancel()
    },
    onSelectAll(selection) {
      const disabledIds = this.disabledEquipmentList.map((item) => item.equipmentId)

      if (selection.length === 0) {
        const currentIds = this.equipmentList.map((item) => item.equipmentId)
        this.selectedEquipments = this.selectedEquipments.filter((item) => !currentIds.includes(item.equipmentId))
        return
      }

      const newSelection = selection
        .filter((item) => !disabledIds.includes(item.equipmentId))
        .map((item) => ({ ...item }))

      const currentIds = this.equipmentList.map((item) => item.equipmentId)
      const otherSelected = this.selectedEquipments.filter((item) => !currentIds.includes(item.equipmentId))
      this.selectedEquipments = [...otherSelected, ...newSelection]
    },
    onSelect(selection, row) {
      // 实时排除禁用器材
      if (this.disabledEquipmentList.some((item) => item.equipmentId === row.equipmentId)) return

      const exists = selection.some((item) => item.equipmentId === row.equipmentId)
      if (!exists) {
        this.selectedEquipments = this.selectedEquipments.filter((item) => item.equipmentId !== row.equipmentId)
      } else {
        const alreadyIn = this.selectedEquipments.some((item) => item.equipmentId === row.equipmentId)
        if (!alreadyIn) {
          this.selectedEquipments.push({ ...row })
        }
      }
    },
    onCancel() {
      this.isShow = false
    },
    selectable(row) {
      const disabledIds = this.disabledEquipmentList.map((item) => item.equipmentId)
      const disabled = this.type === 'check' ? row.canCheckQuantity <= 0 : row.canUsedQuantity <= 0
      return !disabledIds.includes(row.equipmentId) && !disabled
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
.table-wrapper {
  // height: 100%; // 不用 flex:1
  flex: 1;
  display: flex;
  flex-direction: column;
  min-width: 0; // ✅ 避免 flex 子项把内容撑爆
}

.table-container {
  flex: 1; // ✅ 表格区域占满剩余空间
  overflow-x: auto; // ✅ 横向滚动
  overflow-y: auto; // ✅ 如果表格很高，也能纵向滚动
}
</style>
