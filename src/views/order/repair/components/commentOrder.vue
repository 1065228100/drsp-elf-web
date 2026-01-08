<template>
  <div>
    <el-form @submit.native.prevent ref="formData" :model="formData">
      <el-form-item class="dialog-form-item" label="响应速度:">
        <el-rate v-model="formData.speed" show-text :texts="texts"> </el-rate>
      </el-form-item>
      <el-form-item class="dialog-form-item" label="服务态度:">
        <el-rate v-model="formData.attitude" show-text :texts="texts"> </el-rate>
      </el-form-item>
      <el-form-item class="dialog-form-item" label="服务质量:">
        <el-rate v-model="formData.quality" show-text :texts="texts"> </el-rate>
      </el-form-item>
      <el-form-item label="签名:" prop="sign" :rules="{ required: true, message: '请输入', trigger: 'change' }">
        <el-input
          type="textarea"
          v-model="formData.sign"
          :autosize="{ minRows: 4, maxRows: 6 }"
          class="dialog-form-input"
          placeholder="请填写处理结果"
        />
      </el-form-item>
      <el-form-item>
        <el-button type="primary" @click="submitComment">提交验收</el-button>
        <el-button @click="$emit('cancel')">取 消</el-button>
      </el-form-item>
    </el-form>
  </div>
</template>

<script>
import ApiRepair from '@/apis/repair'
export default {
  name: 'commentOrder',
  props: {
    orderNo: String
  },
  data() {
    return {
      texts: ['非常差', '差', '一般', '满意', '超满意'],
      loading: false,
      formData: {
        attitude: 0, //服务态度
        quality: 0, // 服务质量
        speed: 0, //响应速度
        sign: '' //（后端叫签名。。。真的扯）
      }
    }
  },
  methods: {
    submitComment() {
      this.$refs['formData'].validate((valid) => {
        if (valid) {
          if (this.formData.attitude && this.formData.speed && this.formData.quality) {
            this.loading = true
            ApiRepair.estimateRepairOrderDetail({ ...this.formData, orderNo: this.orderNo })
              .then(() => {
                this.loading = false
                this.$message.success('操作成功!')
                this.$emit('success')
                this.$refs['formData'].resetFields()
              })
              .catch((err) => {
                this.loading = false
                err.errMsg && this.$message.error(err.errMsg)
              })
          } else {
            this.$message.info('请验收...')
          }
        }
      })
    }
  }
}
</script>

<style scoped lang="scss">
.dialog-body {
  padding: 0 30px;
}
.dialog-form-item {
  display: flex;
  align-items: center;
  justify-content: left;
  .el-form-item__content {
    margin-left: 10px;
  }
}
</style>
