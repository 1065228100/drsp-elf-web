<template>
  <el-dialog
    custom-class="contentSettingDialog"
    :title="title"
    :visible.sync="visible"
    width="700px"
    :close-on-click-modal="false"
    :close-on-press-escape="false"
    :before-close="closeDialog"
  >
    <el-form
      ref="form"
      :disabled="isdisable"
      :model="form"
      :rules="rules"
      label-width="100px"
      class="demo-ruleForm"
      v-loading="loading"
    >
      <!-- 品牌名称 -->
      <el-form-item label="品牌名称：" prop="brandName">
        <el-input clearable v-model="form.brandName" placeholder="请输入品牌名称"></el-input>
      </el-form-item>

      <!-- 品牌描述 -->
      <el-form-item label="品牌描述：" prop="brandDesc">
        <el-input type="textarea" v-model="form.brandDesc" placeholder="请输入品牌描述" :rows="3"></el-input>
      </el-form-item>

      <!-- 品牌货标编号 -->
      <el-form-item label="品牌货标编号：" prop="informationCode">
        <el-input clearable v-model="form.informationCode" placeholder="请输入品牌货标编号"></el-input>
      </el-form-item>

      <!-- 是否有效 -->
      <el-form-item label="是否有效：" prop="status">
        <el-switch v-model="form.status" :active-value="1" :inactive-value="0" />
      </el-form-item>
    </el-form>
    <div slot="footer" class="dialog-footer" style="text-align: right">
      <template v-if="!isdisable">
        <el-button @click="closeDialog">取消</el-button>
        <el-button type="primary" @click="submitForm">确定</el-button>
      </template>
      <template v-else>
        <el-button type="primary" @click="isdisable = false" v-hasPermission="'edit'">编辑</el-button>
      </template>
    </div>
  </el-dialog>
</template>

<script>
import { brandCreate, brandModify } from '@/apis/settlementCenter'

export default {
  name: 'BrandDialog',

  components: {},
  props: {
    visible: {
      type: Boolean,
      default: false
    },
    dialogData: {
      type: Object,
      default: () => {}
    }
  },
  data() {
    return {
      isdisable: true,
      form: {
        brandName: '',
        brandDesc: '',
        informationCode: '',
        status: 1
      },
      rules: {
        brandName: [{ required: true, message: '请输入品牌名称', trigger: 'blur' }]
      },

      loading: false
    }
  },
  computed: {
    title() {
      return this.isEdit ? '品牌详情' : '新增品牌'
    },
    isEdit() {
      return Object.values(this.dialogData).length > 0
    }
  },
  watch: {
    visible(newVal) {
      if (newVal) {
        // 弹窗打开
        this.$nextTick(() => {
          this.$refs.form && this.$refs.form.resetFields()
          if (this.isEdit) {
            this.isdisable = true
            Object.assign(this.form, this.dialogData) // 回显
          } else {
            this.isdisable = false
            Object.assign(this.form, {
              brandName: '',
              brandDesc: '',
              informationCode: '',
              status: 1
            }) // 清空
          }
        })
      }
    }
  },
  created() {},
  methods: {
    submitForm() {
      this.$refs.form.validate(async (valid) => {
        if (valid) {
          try {
            this.loading = true
            this.isEdit ? await brandModify(this.form) : await brandCreate(this.form)
            this.$message.success(`${this.isEdit ? '修改' : '添加'}成功！`)
            this.closeDialog()
            this.$emit('success')
          } catch (error) {
            console.log(error)
            error.errMsg && this.$message.error(error.errMsg)
          } finally {
            this.loading = false
          }
        }
      })
    },
    closeDialog() {
      this.$emit('update:visible', false)
    }
  }
}
</script>

<style scoped></style>
