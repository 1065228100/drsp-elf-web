<template>
  <el-dialog
    custom-class="contentSettingDialog"
    title="添加外包结算单"
    :visible.sync="dialogVisible"
    :close-on-click-modal="false"
    :lock-scroll="true"
    @close="handleClose(false)"
    width="900px"
  >
    <el-form ref="form" :inline="true" :rules="rules" :model="form" label-width="100px" size="small">
      <el-form-item label="外包结算单：" prop="settleNo">
        <el-input style="min-width: 220px" clearable v-model.trim="form.settleNo"></el-input>
      </el-form-item>
      <el-form-item>
        <el-button style="vertical-align: middle" size="small" type="primary" @click="onSearch">查询</el-button>
      </el-form-item>
    </el-form>
    <el-table
      v-loading="tableLoading"
      ref="multipleTable"
      :data="tableData"
      tooltip-effect="dark"
      style="width: 100%"
      @selection-change="handleSelectionChange"
    >
      <el-table-column type="selection" width="55"> </el-table-column>
      <el-table-column label="名称" prop="name"> </el-table-column>
      <el-table-column prop="score" label="金额" width="120"> </el-table-column>
      <el-table-column prop="memo" label="备注" width="120"> </el-table-column>
    </el-table>
    <span slot="footer" class="dialog-footer">
      <el-button @click="handleClose(false)">取 消</el-button>
      <el-button type="primary" @click="addOutSource">确 定</el-button>
    </span>
  </el-dialog>
</template>

<script>
import ApiOrder from '@/apis/order'
export default {
  name: 'OutSourceDialog',
  components: {},
  props: {
    dialogVisible: {
      type: Boolean,
      default: false
    }
  },
  data() {
    return {
      form: {
        settleNo: ''
      },
      tableData: [],
      multipleSelection: [],
      rules: {
        settleNo: [{ required: true, message: '请输入外包结算单号', trigger: 'blur' }]
      },
      tableLoading: false
    }
  },
  computed: {},
  watch: {},
  created() {},
  methods: {
    addOutSource() {
      if (this.multipleSelection.length === 0) {return this.$message.error('请选择要添加的外包结算单')}
      this.$emit('setOutsourceList', this.multipleSelection)
      this.$emit('updateVisible', false)
    },
    onSearch() {
      console.log('onSearch')
      this.$refs['form'].validate(async (valid) => {
        if (valid) {
          this.tableLoading = true
          this.multipleSelection = []
          const data = await ApiOrder.getOutsourceListAPI({ settleNo: this.form.settleNo })

          if (data) {
            data.typeCount = 1
            this.tableData = [data]
          } else {
            this.tableData = []
            this.$message.error('没有找到相关数据')
          }
          this.tableLoading = false
          //   getOutsourceListAPI
        }
      })
    },
    handleClose(visible) {
      this.$emit('updateVisible', visible)
    },
    handleSelectionChange(val) {
      this.multipleSelection = val
      console.log(this.multipleSelection)
    }
  }
}
</script>

<style scoped></style>
