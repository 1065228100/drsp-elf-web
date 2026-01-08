<!-- 设备/故障类型列表 -->
<template>
  <el-dialog
    :title="title"
    custom-class="contentSettingDialog"
    :visible.sync="dialogVisible"
    width="700px"
    :before-close="handleClose"
  >
    <el-table
      v-loading="tableLoading"
      ref="multipleTable"
      :data="tableData"
      tooltip-effect="dark"
      style="width: 100%"
      @selection-change="handleSelectionChange"
    >
      <el-table-column type="selection" :selectable="checkSelectSet" width="55"> </el-table-column>
      <el-table-column label="序号" width="120" type="index"> </el-table-column>
      <el-table-column prop="enumName" label="名称" width="200" show-overflow-tooltip> </el-table-column>
      <el-table-column prop="enumDesc" label="描述" show-overflow-tooltip>
        <template>
          <span slot-scope="scope">{{ scope.row.enumDesc || '--' }}</span>
        </template>
      </el-table-column>
    </el-table>
    <div slot="footer" class="dialog-footer">
      <el-button size="small" @click="reasonCancel">取消</el-button>
      <el-button size="small" :loading="reasonLoading" type="primary" @click="reasonConfirm">确定</el-button>
    </div>
  </el-dialog>
</template>

<script>
import ApiBaseInfo from '@/apis/baseInfo'
import ApiServiceProvider from '@/apis/serviceProvider'
export default {
  name: 'TypeListDialog',
  components: {},
  props: {
    dialogVisible: false,
    reasonLoading: false,
    formObj: {
      type: Object,
      default: () => {
        return {}
      }
    },
    title: {
      type: String,
      default: '添加产品设备类型'
    },
    type: {
      type: Number,
      default: 1
    },
    sceneId: {
      type: String,
      required: true
    },
    pid: {
      type: String,
      default: null
    },
    deviceTypeList: {
      // 设备类型列表
      type: Array,
      default: () => {
        return []
      }
    },
    faultTypeList: {
      // 故障类型列表
      type: Array,
      default: () => {
        return []
      }
    }
  },
  data() {
    return {
      tableData: [],
      detailRequests: [],
      tableLoading: false
    }
  },
  computed: {},
  watch: {},
  created() {
    this.getTableList()
  },
  methods: {
    toggleSelection(rows) {
      // 检查输入是否有效
      if (!this.$refs.multipleTable) {
        console.error('Multiple table reference not found')
        return
      }

      if (rows) {
        rows.forEach((row) => {
          // 查找对应项的索引
          const index = this.tableData.findIndex((item) => item.enumName === row.name)

          // 处理找不到对应项的情况
          if (index === -1) {
            console.warn(`Item with sxCode ${row.sxCode} not found in tableData`)
            return
          }

          this.tableData[index].disabled = true
          // console.log(this.tableData)
          // 选择对应的行
          // this.$nextTick(() => {
          //   this.$refs.multipleTable.toggleRowSelection(this.tableData[index], true)
          // })
        })
      } else {
        this.$refs.multipleTable.clearSelection()
      }
    },
    handleSelectionChange(val) {
      this.detailRequests = val
    },
    handleClose() {
      this.$emit('close')
    },
    reasonCancel() {
      this.$emit('close')
    },
    async reasonConfirm() {
      try {
        const detailRequests = this.detailRequests.map((item) => {
          return {
            id: item.id,
            description: item.enumDesc,
            name: item.enumName,
            sxCode: item.dictionaryCode
          }
        })
        await ApiBaseInfo.serviceSceneContentCreateAPI({
          sceneId: this.sceneId,
          type: this.type,
          detailRequests,
          pid: this.pid
        })
        this.$message.success('添加成功')
        this.$emit('close')
      } catch (error) {
        error.errMsg && this.$message.error(error.errMsg)
      }
    },
    async getTableList() {
      try {
        this.tableLoading = true
        let dictionaryCode
        this.type == '1' ? (dictionaryCode = 'device_type') : (dictionaryCode = 'fault_type')
        const res = await ApiServiceProvider.getDictionaryValueList({ dictionaryCode })
        this.tableData = res
        if (this.type === 1) {
          this.toggleSelection(this.deviceTypeList)
        }
        if (this.type === 2) {
          this.toggleSelection(this.faultTypeList)
        }
      } catch (error) {
        error.errMsg && this.$message.error(error.errMsg)
      } finally {
        this.tableLoading = false
      }
    },
    // 禁用已经选择的
    checkSelectSet(row, index) {
      return !row.disabled
    }
  }
}
</script>

<style scoped></style>
