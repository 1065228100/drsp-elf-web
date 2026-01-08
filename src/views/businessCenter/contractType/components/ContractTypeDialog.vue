<template>
  <el-dialog
    :title="isEdit ? '编辑合同类型' : '添加合同类型'"
    :visible.sync="visible"
    width="600px"
    :before-close="handleClose"
    :close-on-click-modal="false"
    custom-class="contentSettingDialog"
  >
    <el-form :model="form" :rules="rules" ref="form" label-width="120px">
      <el-form-item label="合同类型名称：" prop="contractTypeName">
        <el-input v-model="form.contractTypeName" placeholder="请输入合同类型名称" />
      </el-form-item>
      <el-form-item label="收支方向：" prop="direction">
        <el-select style="width: 100%" v-model="form.direction" placeholder="请选择收支方向">
          <el-option v-for="item in options" :key="item.value" :label="item.label" :value="item.value"> </el-option>
        </el-select>
      </el-form-item>
      <el-form-item label="负责部门：" prop="departmentId">
        <el-cascader
          clearable
          placeholder="请选择负责部门"
          style="width: 100%"
          v-model="form.departmentId"
          :options="departmentTree"
          :props="{
            emitPath: false,
            value: 'id',
            label: 'name',
            children: 'children',
            checkStrictly: true
          }"
        ></el-cascader>
      </el-form-item>

      <el-form-item label="备注：" prop="remark">
        <el-input v-model="form.remark" placeholder="请输入备注" />
      </el-form-item>
    </el-form>
    <div slot="footer" class="dialog-footer">
      <el-button @click="handleClose">取消</el-button>
      <el-button type="primary" :loading="loading" @click="handleSubmit">确定</el-button>
    </div>
  </el-dialog>
</template>

<script>
import { mapState } from 'vuex'
import { contractTypeCreate, contractTypeModify, departmentTree } from '@/apis/settlementCenter'
export default {
  name: 'MyInvoiceDialog',
  props: {
    visible: { type: Boolean, required: true },
    isEdit: { type: Boolean, default: false },
    editData: { type: Object, default: () => ({}) }
  },
  data() {
    return {
      form: {
        contractTypeName: '',
        direction: '',
        departmentId: '',
        remark: ''
      },
      rules: {
        contractTypeName: [{ required: true, message: '请输入合同类型名称', trigger: 'blur' }],
        direction: [{ required: true, message: '请选择收支方向', trigger: 'change' }],
        departmentId: [{ required: true, message: '请选择负责部门', trigger: 'change' }]
      },
      loading: false,
      options: [
        {
          value: '收入合同',
          label: '收入合同'
        },
        {
          value: '支出合同',
          label: '支出合同'
        },
        {
          value: '其它',
          label: '其它'
        }
      ],
      departmentTree: []
    }
  },
  watch: {
    visible(val) {
      if (val) {
        this.initForm()
      }
    },
    editData: {
      handler(val) {
        if (this.isEdit && Object.values(val).length > 0) {
          this.form = { ...val }
        }
      },
      deep: true
    }
  },
  computed: {
    ...mapState({
      tenantId: (state) => state.user.tenantId
    })
  },
  created() {
    this.getDepartmentTree()
  },
  methods: {
    async getDepartmentTree() {
      try {
        const data = await departmentTree()
        this.departmentTree = data || []
      } catch (error) {
        error.errMsg && this.$message.error(error.errMsg)
      }
    },
    initForm() {
      if (this.isEdit && this.editData) {
        this.form = { ...this.editData }
      } else {
        this.form = {
          contractTypeName: '',
          direction: '',
          departmentId: '',

          remark: ''
        }
      }
    },
    handleClose() {
      // 清空表单校验
      this.$refs['form'].resetFields()
      // this.$nextTick(() => {})
      this.$emit('update:visible', false)
    },
    async handleSubmit() {
      this.$refs.form.validate(async (valid) => {
        if (!valid) return
        this.loading = true
        try {
          if (this.isEdit) {
            await contractTypeModify(this.form)
            this.$message.success('编辑成功')
          } else {
            await contractTypeCreate(this.form)
            this.$message.success('新增成功')
          }
          this.$emit('success')
          this.handleClose()
        } catch (e) {
          this.$message.error(e.errMsg || '操作失败')
        } finally {
          this.loading = false
        }
      })
    }
  }
}
</script>
