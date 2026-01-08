<template>
  <div class="temp-flow-add-component" v-cLoading="loading">
    <el-form label-width="120px" size="small" :rules="formRules" :model="formQuery" ref="flowRef">
      <el-form-item label="文件类型:" prop="type">
        <el-radio-group v-model="formQuery.type" :disabled="flowInfo.restrictImage">
          <el-radio v-for="(item, index) in fileTypesList" :key="index" :label="item.prop">
            {{ item.label }}({{ item.des }})
          </el-radio>
        </el-radio-group>
      </el-form-item>
      <el-form-item label="字段名称:" prop="name">
        <el-input placeholder="请输入" v-model="formQuery.name" />
      </el-form-item>
      <el-form-item label="附件数量:" prop="maxAmount">
        <el-input-number :min="1" :max="9" step-strictly v-model="formQuery.maxAmount" :step="1" />
      </el-form-item>
      <el-form-item>
        <el-button type="primary" @click="tapSure">确定</el-button>
        <el-button @click="tapCancel">取消</el-button>
      </el-form-item>
    </el-form>
  </div>
</template>

<script>
import { FileTypes } from '@/config/enums'
import ApiProcess from '@/apis/process'

const formRules = {
  name: [{ required: true, message: '请输入字段名称' }],
  maxAmount: [{ required: true, message: '请限制附件数量' }],
  type: [{ required: true, message: '请选择文件类型' }]
}

export default {
  name: 'tempFlowAdd',
  data() {
    return {
      loading: false,
      formRules,
      fileTypesList: Object.keys(FileTypes).map((key) => FileTypes[key]),
      //因为只有add 所以可以直接把参数放这里
      formQuery: {
        type: FileTypes.image.prop,
        name: '',
        maxAmount: 1,
        ext: ''
      }
    }
  },
  props: {
    flowInfo: {
      type: Object,
      required: true
    }
  },

  methods: {
    tapCancel() {
      this.$emit('cancel')
    },

    tapSure() {
      this.$refs['flowRef'].validate((valid) => {
        if (valid) {
          //提交
          const item = FileTypes[this.formQuery.type]
          if (item) {
            this.formQuery.ext = item.accept
          }
          this.loading = true
          ApiProcess.projectAdd({ ...this.formQuery, group: this.flowInfo.key })
            .then((res) => {
              this.loading = false
              this.$log(res)
              this.$message.success('添加成功')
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

<style scoped></style>
