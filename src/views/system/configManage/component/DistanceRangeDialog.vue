<template>
  <el-dialog
    :title="title"
    custom-class="contentSettingDialog"
    :visible.sync="dialogVisible"
    width="700px"
    :before-close="handleClose"
    :close-on-click-modal="false"
  >
    <el-form :model="formObj" :rules="rules" ref="form">
      <el-form-item label="区间范围：" :label-width="formLabelWidth" prop="rangeMaxValue">
        <el-input
          v-model.number="formObj.rangeMinValue"
          type="number"
          style="width: 120px"
          placeholder="最小距离"
        ></el-input>
        <span style="margin: 0 15px">——</span>
        <el-input
          v-model.number="formObj.rangeMaxValue"
          type="number"
          style="width: 120px"
          placeholder="最大距离"
        ></el-input>
      </el-form-item>
      <el-form-item label="基础绩效值：" :label-width="formLabelWidth" prop="score">
        <el-input-number v-model="formObj.score" :min="0" controls-position="right"></el-input-number>
      </el-form-item>
      <el-form-item label="比例值系数：" :label-width="formLabelWidth" prop="scale">
        <el-input-number
          v-model="formObj.scale"
          :min="1"
          :precision="0"
          placeholder="请输入比例值系数"
        ></el-input-number>
      </el-form-item>
      <el-form-item label="备注：" :label-width="formLabelWidth" prop="memo">
        <el-input v-model="formObj.memo" type="textarea" :rows="3" placeholder="请输入备注"></el-input>
      </el-form-item>
    </el-form>
    <div slot="footer" class="dialog-footer">
      <el-button size="small" @click="handleClose">取消</el-button>
      <el-button size="small" type="primary" @click="reasonConfirm">确定</el-button>
    </div>
  </el-dialog>
</template>

<script>
import ApiOrder from '@/apis/order'

export default {
  name: 'DistanceRangeDialog',
  components: {},
  props: {
    dialogVisible: {
      type: Boolean,
      default: false
    }
  },
  data() {
    const validateDistance = (rule, value, callback) => {
      const { rangeMinValue, rangeMaxValue } = this.formObj
      if (rangeMinValue === undefined || rangeMinValue === null || rangeMinValue === '') {
        callback(new Error('请输入最小距离'))
      } else if (rangeMaxValue === undefined || rangeMaxValue === null || rangeMaxValue === '') {
        callback(new Error('请输入最大距离'))
      } else if (Number(rangeMinValue) > Number(rangeMaxValue)) {
        callback(new Error('最大距离必须大于最小距离'))
      } else {
        callback()
      }
    }
    return {
      formLabelWidth: '150px',
      rules: {
        rangeMaxValue: [{ validator: validateDistance, trigger: 'blur' }],
        score: [{ required: true, message: '请输入费用', trigger: 'blur' }]
      },
      formObj: {
        rangeMinValue: '',
        rangeMaxValue: '',
        score: 0,
        memo: '',
        scale: 1
      }
    }
  },
  computed: {
    title() {
      return this.formObj.id ? '修改区间' : '新增区间'
    }
  },
  watch: {
    'formObj.rangeMinValue'() {
      if (this.$refs.form && this.formObj.rangeMaxValue) {
        this.$refs.form.validateField('rangeMaxValue')
      }
    }
  },
  created() {},
  methods: {
    reasonConfirm() {
      this.$refs.form.validate(async (valid) => {
        if (valid) {
          try {
            const params = {
              ...this.formObj,
              orderType: 5,
              name: '上门费',
              type: 1
            }
            if (params.id) {
              await ApiOrder.performanceTypeModify({ ...params })
            } else {
              await ApiOrder.performanceTypeCreate({ ...params })
            }
            this.$message.success(`${params.id ? '修改' : '添加'}成功`)
            this.$emit('confirm')
            this.handleClose()
          } catch (error) {
            error.errMsg && this.$message.error(error.errMsg)
          }
        }
      })
    },
    handleClose() {
      this.$refs.form.resetFields()
      this.formObj = {
        rangeMinValue: '',
        rangeMaxValue: '',
        score: 0,
        scale: 1
      }
      this.$emit('update:dialogVisible', false)
    }
  }
}
</script>

<style scoped></style>
