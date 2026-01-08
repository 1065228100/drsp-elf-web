<template>
  <div>
    <el-dialog :title="`${getOperTypeName}器材`" :visible.sync="dialogVisible" width="400px"
      custom-class="contentSettingDialog" :close-on-click-modal="false">
      <el-form label-width="81px" label-position="right" size="small" :model="input" :rules="rules" ref="addForm">
        <FormInput prop="name" title="器材名称" v-model="input.name" v-if="operType != 2" maxlength="20" />
        <FormInput prop="brand" title="品牌" v-model="input.brand" v-if="operType != 2" maxlength="30" />
        <FormInput prop="modelNumber" title="型号" v-model="input.modelNumber" v-if="operType != 2" maxlength="30" />
        <FormInput prop="unit" title="单位" v-model="input.unit" v-if="operType != 2" maxlength="4" />
      </el-form>
      <span slot="footer" class="dialog-footer">
        <el-button :disabled="loading" size="small" @click="dialogVisible = false">取 消</el-button>
        <el-button size="small" type="primary" @click="handleConfirm">确 定</el-button>
      </span>
    </el-dialog>
  </div>
</template>

<script>
import ApiSystem from '@/apis/system'
import { FormInput } from "@/components/form"
export default {
  data() {
    return {
      input: {
        name: '',
        unit: ''
      },
      operType: 0,
      rules: {
        name: [{ required: true, message: '器材名称不能为空', trigger: 'change' }],
        unit: [{ required: true, message: '单位不能为空', trigger: 'change' }],
        brand: [
          { required: true, message: '品牌不能为空', trigger: 'blur' },
          { pattern: /^[\u4e00-\u9fa5a-zA-Z0-9_\-@()*]{1,30}$/, message: '品牌格式不正确', trigger: 'blur' }
        ],
        modelNumber: [{ required: true, message: '型号不能为空', trigger: 'blur' }]
      },
      dialogVisible: false,
      loading: false,
    }
  },
  components: { FormInput },
  computed: {
    getOperTypeName() {
      let mapList = ['创建', '编辑', '查看']
      return mapList[this.operType]
    }
  },
  watch: {},
  methods: {
    initData(operType, initVal) {
      this.operType = operType
      this.input = initVal ?
        JSON.parse(JSON.stringify(initVal))
        : { name: '', unit: '' }
      this.dialogVisible = true
      setTimeout(() => {
        this.$refs.addForm.clearValidate()
      })
    },
    async handleConfirm() {
      this.$refs['addForm'].validate(async (valid) => {
        if (!valid) return false
        try {
          this.loading = true
          const isCreate = this.operType == 0
          const promise = isCreate ? ApiSystem.createDictEquipment(this.input)
            : ApiSystem.modifyDictEquipment(this.input)
          await promise
          this.$message.success(isCreate ? '已创建' : '已修改')
          this.dialogVisible = false
          this.loading = false
          this.$emit('onSuccessQuery')
        } catch (err) {
          this.dialogVisible = false
          this.loading = false
          this.$log.error(err)
          err.errMsg && this.$message.error(err.errMsg)
        }
      })
    }
  }
}
</script>
<style lang="scss" scoped>
.adviseWord {
  padding-right: 0;
  font-size: 14px;
  font-family: PingFangSC-Regular, PingFang SC;
  font-weight: 400;
  color: #999;
  line-height: 24px;
  margin-top: 5px;
}
</style>
