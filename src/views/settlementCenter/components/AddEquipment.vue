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
      <template v-for="tag in dataMap">
        <el-tag
          :key="tagItem + index"
          @close="handleClose(tagItem)"
          :disable-transitions="false"
          v-for="(tagItem, index) in tag"
          closable
          class="mr8"
        >
          <span>{{ tagItem }}</span>
          <!-- <span> - {{ getName(tagItem) }}</span>  -->
        </el-tag>
      </template>
    </div>
    <div class="flex-space-between" style="height: 400px">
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
      <div style="flex: 1; height: 100%">
        <div class="mb8">
          <el-input
            class="mr8"
            size="small"
            style="width: 200px; height: 32px"
            placeholder="请输入器材名称"
            clearable
            v-model="params.name"
          />
          <el-input
            class="mr8"
            size="small"
            style="width: 200px; height: 32px"
            placeholder="请输入器材型号"
            clearable
            v-model="params.modelNumber"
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
        >
          <el-table-column type="selection" width="55" :selectable="selectable" />
          <el-table-column label="器材名称" min-width="100">
            <template slot-scope="{ row }">{{ row.name || '--' }}</template>
          </el-table-column>
          <el-table-column label="器材型号" min-width="100">
            <template slot-scope="{ row }">{{ row.modelNumber || '--' }}</template>
          </el-table-column>
          <el-table-column label="器材类型" min-width="100">
            <template slot-scope="{ row }">{{ row.groupName || '--' }}</template>
          </el-table-column>
          <el-table-column label="单位" min-width="100">
            <template slot-scope="{ row }">{{ row.unit || '--' }}</template>
          </el-table-column>
          <el-table-column label="品牌厂商" min-width="100">
            <template slot-scope="{ row }">{{ row.brand || '--' }}</template>
          </el-table-column>

          <el-table-column show-overflow-tooltip label="备注" min-width="150">
            <template slot-scope="{ row }">{{ row.memo || '--' }}</template>
          </el-table-column>
        </el-table>

        <!-- 分页 -->
        <!--        <Pagination-->
        <!--          :total="total"-->
        <!--          :pageNo.sync="params.pageNo"-->
        <!--          :pageSize.sync="params.pageSize"-->
        <!--          @pageChange="onSearch"-->
        <!--          padding="20px 20px 0 20px"-->
        <!--        />-->
      </div>
    </div>

    <template #footer>
      <el-button @click="onCancel" size="small">取消</el-button>
      <el-button type="primary" size="small" @click="onConfirm">确定</el-button>
    </template>
  </el-dialog>
</template>

<script>
import Api from '@/apis/system'
import { FormInput } from '@/components/form'
import Pagination from '@/components/pagination/contentSettingStyle'
import _ from 'lodash'
import Decimal from 'decimal.js'

export default {
  name: 'AddEquipment',
  components: {
    FormInput,
    Pagination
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
        groupId: '',
        modelNumber: '' // 器材型号搜索
      },
      total: 0,
      currentIndex: 0, // 默认选择第一个
      dataMap: {}, // 多选的数据
      allMultipleData: [], // 所有已经选过的数据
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
    }
  },
  async mounted() {
    await this.getEquipmentTypeList()
    await this.getEquipmentList()
  },
  methods: {
    /**
     * 点击tab
     */
    async onClickTab(id, index) {
      this.params.groupId = id
      this.currentIndex = index
      await this.getEquipmentList()
      this.$nextTick(() => {
        const currentSelect = this.dataMap[this.params.groupId] || []
        const allSelect = this.dataMap['全部设备类型'] || []
        const nameList = [...currentSelect, ...allSelect]
        const rows = this.equipmentList.filter((item) => nameList.includes(item.name))
        rows.forEach((row) => {
          this.$refs.multipleTable.toggleRowSelection(row)
        })
      })
    },
    /**
     * 获取设备类型
     * @returns {Promise<void>}
     */
    async getEquipmentTypeList() {
      const res = await Api.getEquipmentGroupList(this.params)
      this.equipmentTypeList = res.result || []
      this.equipmentTypeList.unshift({ groupName: '全部', groupId: '' })
    },
    /**
     * 获取设备列表
     */
    async getEquipmentList() {
      const res = await Api.postDictEquipmentList(this.params)
      this.equipmentList = res.result || []
      if (!this.allEquipmentList.length) {
        this.allEquipmentList = this.equipmentList
      }
      this.total = res.total || 0
    },
    /**
     * 获取类型名称
     */
    getName(name) {
      const result = this.allEquipmentList.find((item) => item.name === name)
      return _.get(result, 'modelNumber') || ''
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
      const allSelectNames = Object.values(this.dataMap).flat()
      const selectedData = this.allMultipleData.filter((item) => {
        return allSelectNames.includes(`${item.name}${item.modelNumber}`) // 以name+modelNumber作为唯一键
      })
      const cloneData = _.cloneDeep(selectedData)

      const data = cloneData.map((item) => {
        const result = this.allEquipmentList.find(
          (itemX) => `${itemX.name}${itemX.modelNumber}` === `${item.name}${item.modelNumber}` // 以name+modelNumber作为唯一键
        )

        return {
          id: _.get(result, 'id', ''),
          brand: _.get(result, 'brand', ''),
          modelNumber: _.get(result, 'modelNumber', ''),
          unit: _.get(result, 'unit', ''),
          settleUnitPrice: '',
          provided: _.get(result, 'supplyMode', '').includes('甲供') ? 1 : 0,
          name: _.get(result, 'name', ''),
          equipmentId: _.get(result, 'id', ''),
          taxed: 1,
          type: 2, // 其他结算器材
          settled: 1, // 是否结算
          installQuantity: 1, // 数量为1
          sortNumber: Math.random() * 1000 // 序号
        }
      })
      this.$emit('onConfirm', data)
      this.onCancel()
    },
    /**
     * 手动选择复选框
     * @param data
     */
    onSelect(data) {
      // 如果在全部页面选择的
      if (!this.params.groupId) {
        this.$set(
          this.dataMap,
          '全部',
          data.map((item) => item.name + item.modelNumber) // 以name+modelNumber作为唯一键
        )
      } else {
        this.$set(
          this.dataMap,
          this.params.groupId,
          data.map((item) => item.name + item.modelNumber) // 以name+modelNumber作为唯一键
        )
      }
      this.allMultipleData = this.mergeObjectsByName(this.allMultipleData, data)
    },
    mergeObjectsByName(arr1, arr2) {
      // 使用 Map，以 name 作为唯一键
      const map = new Map()
      // 遍历第一个数组，将元素加入 Map
      arr1.forEach((item) => map.set(item.name + item.modelNumber, item)) // 以name+modelNumber作为唯一键
      // 遍历第二个数组，将元素加入 Map（如果 name 相同，则覆盖）
      arr2.forEach((item) => map.set(item.name + item.modelNumber, item)) // 以name+modelNumber作为唯一键
      // 将 Map 的值转换为数组
      return Array.from(map.values())
    },
    /**
     * 禁用复选框
     * @param row
     * @returns {boolean}
     */
    selectable(row) {
      return !this.disabledEquipmentList.includes(row.id)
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
      const list = this.dataMap[this.params.groupId].filter((item) => item !== tag)
      this.$set(this.dataMap, this.params.groupId, list)
      this.$nextTick(() => {
        // 筛选出删除的 取消选择
        const nameList = this.dataMap[this.params.groupId] || []
        const rows = this.equipmentList.filter((item) => !nameList.includes(item.name))
        rows.forEach((row) => {
          this.$refs.multipleTable.toggleRowSelection(row)
        })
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
