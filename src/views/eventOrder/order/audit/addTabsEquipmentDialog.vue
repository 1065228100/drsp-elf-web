<!--  点击弹框  -->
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
    <div class="mb16">
      <span>已选：</span>
      <el-tag
        :key="tag.id"
        @close="handleClose(tag)"
        :disable-transitions="true"
        v-for="tag in filteredSelectProductList"
        closable
        class="mr8 mb8"
      >
        <span>{{ tag.name }}</span>
        <span> - {{ tag.modelNumber || '' }}</span>
      </el-tag>
    </div>
    <div class="flex-start" style="align-items: flex-start">
      <div class="box-container mr8" style="height: 400px">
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
      <div class="table-wrapper">
        <el-form :inline="true" :model="params" class="demo-form-inline" size="mini">
          <el-form-item>
            <el-input clearable v-model="params.name" placeholder="请输入器材名称"></el-input>
          </el-form-item>
          <el-form-item>
            <el-input clearable v-model="params.modelNumber" placeholder="请输入型号"></el-input>
          </el-form-item>
          <el-form-item>
            <el-input clearable v-model="params.brand" placeholder="请输入品牌"></el-input>
          </el-form-item>
          <el-form-item>
            <el-input clearable v-model="params.projectName" placeholder="请输入项目名称"></el-input>
          </el-form-item>
          <el-form-item>
            <el-button type="primary" @click="onSearch">查询</el-button>
            <el-button @click="onReset">重置</el-button>
          </el-form-item>
        </el-form>
        <div class="table-container">
          <el-table
            ref="multipleTable"
            :data="equipmentList"
            @select="onSelect"
            @select-all="onSelectAll"
            selection
            v-loading="loading"
            element-loading-text="加载中..."
          >
            <el-table-column type="selection" :selectable="selectable" width="55" />
            <el-table-column label="器材名称" min-width="100" show-overflow-tooltip>
              <template slot-scope="{ row }">{{ row.name || '--' }}</template>
            </el-table-column>
            <el-table-column label="器材型号" min-width="100" show-overflow-tooltip>
              <template slot-scope="{ row }">{{ row.modelNumber || '--' }}</template>
            </el-table-column>
            <el-table-column label="器材类型" min-width="100" show-overflow-tooltip>
              <template slot-scope="{ row }">{{ row.groupName || '--' }}</template>
            </el-table-column>
            <el-table-column label="单位" min-width="100" show-overflow-tooltip>
              <template slot-scope="{ row }">{{ row.unit || '--' }}</template>
            </el-table-column>
            <el-table-column label="品牌厂商" min-width="100" show-overflow-tooltip>
              <template slot-scope="{ row }">{{ row.brand || '--' }}</template>
            </el-table-column>
            <el-table-column v-if="cooperateDataFlag" label="库存" min-width="100">
              <template slot-scope="{ row }">
                <span>{{ row.canUsedQuantity || 0 }}</span>
              </template>
            </el-table-column>
            <!-- 序列号 -->
            <el-table-column label="序列号" min-width="100" show-overflow-tooltip>
              <template slot-scope="{ row }">{{ row.serialFlag ? '是' : '否' }}</template>
            </el-table-column>
            <!-- 图片预览 -->
            <el-table-column label="图片" min-width="100" show-overflow-tooltip>
              <template slot-scope="{ row }">
                <el-button type="text" v-if="row.previewUrl" @click="handlePreview(row)">预览</el-button>
                <span v-else>--</span>
              </template>
            </el-table-column>
            <!-- 项目名称 -->
            <el-table-column label="项目名称" min-width="150" show-overflow-tooltip>
              <template slot-scope="{ row }">
                <span v-if="!row.projectInfos">--</span>
                <template v-else>
                  <!-- <el-tag v-for="(item, index) in row.projectInfos" :key="index">{{ item.projectName }}</el-tag> -->
                  {{ row.projectInfos.map((item) => item.projectName).join('、') }}
                </template>
              </template>
            </el-table-column>
            <el-table-column show-overflow-tooltip label="备注" min-width="150">
              <template slot-scope="{ row }">{{ row.memo || '--' }}</template>
            </el-table-column>
          </el-table>
        </div>
      </div>
    </div>

    <template #footer>
      <el-button @click="onCancel" size="small">取消</el-button>
      <el-button type="primary" size="small" @click="onConfirm">确定</el-button>
    </template>

    <!-- 图片预览 -->
    <el-image-viewer
      v-if="showViewer"
      :on-close="
        () => {
          showViewer = false
        }
      "
      :url-list="showImgList"
    />
  </el-dialog>
</template>

<script>
import Api from '@/apis/system'
import { FormInput } from '@/components/form'
import Pagination from '@/components/pagination/contentSettingStyle'
import _ from 'lodash'

export default {
  name: 'AddEquipment',
  components: {
    FormInput,
    Pagination,
    'el-image-viewer': () => import('element-ui/packages/image/src/image-viewer')
  },
  data() {
    return {
      equipmentList: [], // 设备名称
      equipmentTypeList: [], // 设备类型
      params: {
        name: '', // 器材名称搜索
        pageNo: 1,
        pageSize: 500,
        enableStatus: true,
        groupId: ''
      },
      loading: false, // 添加 loading 状态
      total: 0,
      currentIndex: 0, // 默认选择第一个
      selectedEquipments: [], // 存储所有已选择的完整设备数据
      allEquipmentList: [], // 所有设备
      showViewer: false,
      showImgList: []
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
    },
    cooperateDataFlag: {
      type: Boolean,
      default: false
    },
    title: {
      type: String,
      default: ''
    },
    queryTypeFlag: {
      type: Boolean,
      default: true
    },
    needWarehouseId: {
      type: Boolean,
      default: false
    }
  },
  computed: {
    showTitle() {
      if (this.title) return this.title
      return this.cooperateDataFlag ? '选择协同器材' : '选择库存器材'
    },
    isShow: {
      get() {
        return this.isShowDialog
      },
      set(value) {
        this.$emit('update:isShowDialog', value)
      }
    },
    filteredSelectProductList() {
      return this.selectedEquipments.filter((item) => item.cooperateDataFlag === this.cooperateDataFlag)
    }
  },
  watch: {
    // 监听 isShowDialog 的变化
    isShow(newVal) {
      this.$nextTick(() => {
        if (newVal && this.$refs.multipleTable) {
          this.selectedEquipments = this.disabledEquipmentList
          this.getEquipmentTypeList()
        }
      })
    }
  },
  async mounted() {
    await this.getEquipmentTypeList()
  },
  methods: {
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
    /**
     * 设置表格选中状态
     */
    setTableSelection() {
      if (!this.$refs.multipleTable) return

      this.$refs.multipleTable.clearSelection()
      // 找出当前分类下已选择的设备
      let selectedRows = this.equipmentList.filter((item) =>
        this.filteredSelectProductList.some((selected) => selected.auxiliaryEquipmentId === item.id)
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
      this.params.groupId = id
      this.currentIndex = index
      await this.getEquipmentList()
      this.$nextTick(() => {
        this.setTableSelection()
      })
    },

    /**
     * 获取设备类型
     * @returns {Promise<void>}
     */
    async getEquipmentTypeList() {
      const res = await Api.getEquipmentGroupList({
        ...this.params,
        tenantId: this.cooperateDataFlag ? this.tenantId : ''
      })
      this.equipmentTypeList = res.result || []
      this.equipmentTypeList.unshift({ groupName: '全部', groupId: '' })
      this.getEquipmentList()
    },
    /**
     * 获取设备列表
     */
    async getEquipmentList() {
      try {
        this.loading = true
        const res = await Api.postDictEquipmentList({
          ...this.params,
          tenantId: this.cooperateDataFlag ? this.tenantId : '',
          // 仓库ID计算逻辑：
          // 当需要仓库ID时，使用当前仓库ID；
          // 否则当合作数据标识为真时，也使用当前仓库ID；
          // 其他情况下使用空字符串
          warehouseId: this.cooperateDataFlag ? this.warehouseId : '', // 仓库id
          tenantId: this.cooperateDataFlag ? this.tenantId : '', // 租户id
          cooperateTenantId: this.cooperateDataFlag ? this.$store.getters.tenantId : '',
          queryTypeFlag: this.queryTypeFlag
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
      const cloneData = _.cloneDeep(this.selectedEquipments)
      const data = cloneData.map((item) => ({
        ...item,
        settled: true,
        cooperateDataFlag: item.cooperateDataFlag, // 保持原有的标记
        installQuantity: item.installQuantity || 0 // 数量为0
      }))
      // console.log(data)
      this.$emit('success', data, 'au')
      this.onCancel()
    },
    /**
     * 手动选择复选框
     * @param selection 当前选中的所有行
     * @param row 当前选中/取消的行
     */
    onSelectAll(selection) {
      // 如果selection为空，说明是取消全选
      if (selection.length === 0) {
        // 获取当前分类和搜索条件下的设备ID列表
        const currentEquipmentIds = this.equipmentList.map((item) => item.auxiliaryEquipmentId)
        // 从已选列表中移除当前页面上显示的所有设备
        this.selectedEquipments = this.selectedEquipments.filter(
          (item) => !currentEquipmentIds.includes(item.auxiliaryEquipmentId)
        )
        return
      }

      // 处理全选的情况
      const newSelection = selection.map((item) => ({
        ...item,
        cooperateDataFlag: this.cooperateDataFlag
      }))

      // 获取当前分类和搜索条件下的设备ID列表
      const currentEquipmentIds = this.equipmentList.map((item) => item.auxiliaryEquipmentId)

      // 保留不在当前页面的已选设备
      const otherSelected = this.selectedEquipments.filter(
        (item) => !currentEquipmentIds.includes(item.auxiliaryEquipmentId)
      )

      // 合并其他已选设备和当前全选的设备
      this.selectedEquipments = [...otherSelected, ...newSelection]
    },
    /**
     * 手动选择复选框
     * @param selection 当前选中的所有行
     * @param row 当前选中/取消的行
     */
    onSelect(selection, row) {
      if (row) {
        const currentItem = selection.find((item) => item.auxiliaryEquipmentId === row.auxiliaryEquipmentId)
        if (!currentItem) {
          this.selectedEquipments = this.selectedEquipments.filter(
            (item) => item.auxiliaryEquipmentId !== row.auxiliaryEquipmentId
          )
        }
      }
      // 获取当前分类ID
      const currentGroupId = this.params.groupId
      const currentName = this.params.name
      // 1. 保留其他分类已选择的设备和不同类型（库存/协同）的设备
      /**
       * 这段代码用于过滤出`selectedEquipments`中**不满足特定条件的设备项**，具体逻辑如下：
          1. `item.groupId !== currentGroupId`：设备不属于当前组；
          2. `item.cooperateDataFlag !== this.cooperateDataFlag`：设备的合作数据标志与当前不一致；
          3. `currentName !== ''`：当前名称非空（表示有输入搜索内容）。
        只要满足上述任意一个条件，该设备就会被保留在`otherSelected`中。
       */
      const otherSelected = this.selectedEquipments.filter(
        (item) =>
          (currentGroupId ? item.groupId !== currentGroupId : false) ||
          item.cooperateDataFlag !== this.cooperateDataFlag ||
          currentName !== ''
      )

      // 2. 将当前分类新选择的设备添加到列表中
      const currentSelection = selection
        .filter((item) => !otherSelected.some((selected) => selected.id === item.id))
        .map((item) => ({
          ...item,
          cooperateDataFlag: this.cooperateDataFlag // 标记数据类型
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
      this.selectedEquipments = this.selectedEquipments.filter((item) => item.id !== tag.id)

      // 更新表格选中状态
      this.$nextTick(() => {
        const row = this.equipmentList.find((item) => item.id === tag.id)
        if (row) {
          this.$refs.multipleTable.toggleRowSelection(row, false)
        }
      })
    },
    selectable(row, index) {
      return this.cooperateDataFlag ? row.canUsedQuantity > 0 : true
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
