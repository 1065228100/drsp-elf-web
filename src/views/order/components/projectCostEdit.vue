<template>
  <div class="project-cost-edit-component" v-cLoading="loading">
    <el-form ref="costEditForm" label-width="100px" size="small" :model="listForm" :rules="costFormRules">
      <el-form-item label="业务类型" prop="type">
        <el-radio-group v-model="listForm.type">
          <el-radio-button :label="1">费用追加</el-radio-button>
          <el-radio-button :label="2">费用回退</el-radio-button>
        </el-radio-group>
      </el-form-item>
      <el-form-item :label="listForm.type === 1 ? '增加费用' : '回退费用'" prop="totalAmount">
        <el-input type="number" v-model="listForm.totalAmount" placeholder="请输入费用" />
      </el-form-item>
      <el-form-item label="备注" prop="memo">
        <el-input v-model="listForm.memo" placeholder="变更备注" />
      </el-form-item>
      <el-form-item label="附件" prop="file">
        <file-upload :limit="1" :file-list.sync="fileList" />
      </el-form-item>
      <el-form-item>
        <el-button type="primary" @click="tapSubmit">确定</el-button>
        <el-button @click="$emit('cancel')">取消</el-button>
      </el-form-item>
    </el-form>
  </div>
</template>

<script>
import FileUpload from '@/components/fileUpload/indx'
import { positiveNumberValidator } from '@/utils/validators'
import ApiProject from '@/apis/project'
import Utils from '@/utils'

const costFormRules = {
  totalAmount: [{ required: true, validator: positiveNumberValidator }],
  memo: [{ required: false }],
  file: [{ required: false }]
}

export default {
  name: 'projectCostEdit',
  components: { FileUpload },
  data() {
    return {
      costFormRules,
      loading: false,
      fileList: [],
      listForm: {
        type: 1, //1 费用追加  费用退回
        totalAmount: '',
        memo: ''
      }
    }
  },
  props: {
    orderNo: {
      type: String,
      required: true
    }
  },
  methods: {
    tapSubmit() {
      //点击提交
      this.$refs['costEditForm'].validate((valid) => {
        if (valid) {
          this.$log('submit')
          const queryParams = {
            ...this.listForm,
            orderNo: this.orderNo,
            totalAmount: Utils.yuan2li(this.listForm.totalAmount)
          }
          if (this.fileList.length) {
            queryParams.attach = this.fileList[0].url
          }
          this.loading = true
          ApiProject.costApply(queryParams)
            .then(() => {
              this.loading = false
              this.$message.success('变更费用成功')
              this.$emit('success')
            })
            .catch((err) => {
              this.loading = false
              err.errMsg && this.$message.error(err.errMsg)
            })
        }
      })
    }
  }
}
</script>

<style scoped lang="scss"></style>
