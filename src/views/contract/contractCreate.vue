<template>
  <div class="app-container main-page create-contract-page">
    <div class="page-title">添加合同</div>
    <div class="form-container" v-cLoading="loading">
      <el-form label-width="100px" :model="listForm" :rules="formRules" ref="contractRef">
        <el-form-item label="合同名称:" prop="name">
          <el-input placeholder="请输入合同名称" v-model="listForm.name" />
        </el-form-item>
        <el-form-item label="合同类型:" prop="typeId">
          <el-select v-model="listForm.typeId" placeholder="请选择" @change="changeType">
            <el-option v-for="(item, index) in contractTypes" :key="index" :label="item.value" :value="item.code" />
          </el-select>
        </el-form-item>
        <el-form-item label="关联项目:" prop="relationOrder">
          <el-input v-model="listForm.relationOrder" placeholder="请输入关联项目" />
        </el-form-item>
        <el-form-item label="外包商:" prop="outsourcerId">
          <el-select v-model="listForm.outsourcerId" placeholder="请选择外包商" @change="changeOutsource">
            <el-option v-for="(item, index) in outsourceList" :key="index" :label="item.name" :value="item.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="合同金额:" prop="contractAmount">
          <el-input v-model="listForm.contractAmount" type="number" placeholder="请输入合同金额" />
        </el-form-item>
        <el-form-item label="签署日期:" prop="signingDate">
          <el-date-picker v-model="listForm.signingDate" placeholder="请选择签署日期" />
        </el-form-item>
        <el-form-item label="到期日期:" prop="expireDate">
          <el-date-picker v-model="listForm.expireDate" placeholder="请选择到期日期" />
        </el-form-item>
        <el-form-item label="合同附件:" prop="contractAttach" class="auto-width">
          <file-upload :file-list.sync="listForm.contractAttach" />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="tapSubmit" size="medium">提交</el-button>
        </el-form-item>
      </el-form>
    </div>
  </div>
</template>

<script>
import { DictTypeList } from '../../config/enums'
import ApiFoundation from '@/apis/foundation'
import ApiOutsource from '@/apis/outsource'
import ApiContract from '@/apis/contract'
import FileUpload from '../../components/fileUpload/indx'

const formRules = {
  name: [{ required: true, message: '请输入合同名称' }],
  typeId: [{ required: true, message: '请选择合同类型' }],
  relationOrder: [{ required: false }],
  outsourcerId: [{ required: true, message: '请选择外包商' }],
  contractAmount: [{ required: false }],
  signingDate: [{ required: true, message: '请选择签署日期' }],
  expireDate: [{ required: true, message: '请选择到期日期'}],
  contractAttach: [
    {
      required: true,
      validator: (rules, value, callback) => {
        if (value && value.length) {
          return callback()
        }
        return callback(new Error('请上传合同附件'))
      }
    }
  ]
}

export default {
  name: 'contractCreate',
  components: { FileUpload },
  data() {
    return {
      formRules,
      loading: false,
      contractTypes: [],
      outsourceList: [],
      listForm: {
        name: '',
        typeId: '',
        type: '',
        relationOrder: '', //管理工单
        outsourcerId: '',
        outsourcerName: '', //绑定
        contractAmount: '',
        signingDate: '',
        expireDate: '',
        contractAttach: []
      }
    }
  },
  mounted() {
    this.queryDict()
    this.queryOutsourceList()
  },
  methods: {
    tapSubmit() {
      this.$refs['contractRef'].validate((valid) => {
        if (valid) {
          this.listForm.contractAttach = this.listForm.contractAttach.map((item) => {
            return { ...item, fileName: item.name, uri: item.url }
          })
          this.loading = true
          ApiContract.contractSave({ ...this.listForm })
            .then((res) => {
              this.$log(res)
              this.loading = false
              this.$message.success('保存合同信息成功')
              this.$router.back()
            })
            .catch((err) => {
              this.loading = false
              err.errMsg && this.$message.error(err.errMsg)
            })
        }
      })
    },
    queryOutsourceList() {
      this.loading = true
      //只请求审核通过的
      ApiOutsource.outsourceList({ status: 2 })
        .then((res) => {
          this.loading = false
          this.outsourceList = res.result || []
        })
        .catch((err) => {
          this.loading = false
          err.errMsg && this.$message.error(err.errMsg)
        })
    },
    changeOutsource(val) {
      this.$log('change outsource', val)
      let item = this.outsourceList.find((item) => item.id === val)
      if (item) {
        this.listForm.outsourcerName = item.name
      }
    },
    changeType(val) {
      this.$log('change type', val)
      let item = this.contractTypes.find((item) => item.code === val)
      if (item) {
        this.listForm.type = item.value
      }
    },
    queryDict() {
      ApiFoundation.dictListType({ type: DictTypeList.ContractType })
        .then((res) => {
          this.contractTypes = res.result
        })
        .catch((err) => {
          err.errMsg && this.$message(err.errMsg)
        })
    }
  }
}
</script>

<style scoped lang="scss">
.create-contract-page {
  padding: 25px 30px;
  .page-title {
    padding: 15px 0;
    font-size: 16px;
    font-weight: bold;
  }
  .el-form-item {
    width: 700px;
    .el-select,
    .el-date-editor {
      width: 100%;
    }
  }
}
</style>
