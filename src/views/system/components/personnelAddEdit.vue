<template>
  <div class="personnel-add-edit-component" v-cLoading="loading">
    <div class="form-box">
      <el-form
        label-width="100px"
        :model="listPersonnel"
        size="small"
        ref="personnelForm"
        :rules="formRules"
      >
        <el-form-item label="姓名：" prop="name">
          <el-input :disabled="dialogInfo.isEdit" placeholder="请输入姓名" v-model="listPersonnel.name"/>
        </el-form-item>
        <el-form-item label="手机：" prop="phone">
          <el-input
            :disabled="dialogInfo.isEdit"
            placeholder="请输入手机号"
            v-model="listPersonnel.phone"
          />
        </el-form-item>
        <el-form-item label="所在站点：" prop="providerId">
          <provider-select placeholder="请选择所在站点" width="300px" v-model="listPersonnel.providerId"/>
        </el-form-item>
        <el-form-item label="权限角色：" prop="roleId">
          <el-select v-model="listPersonnel.roleId" placeholder="请选择权限角色">
            <el-option
              v-for="(item, index) in roleList"
              :key="index"
              :label="item.roleName"
              :value="item.roleId"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="职位：" prop="position">
          <el-input placeholder="请输入职位" v-model="listPersonnel.position"/>
        </el-form-item>
        <el-form-item>
          <el-button @click="tapSubmit" type="primary">确定</el-button>
          <el-button @click="tapCancel">取消</el-button>
        </el-form-item>
      </el-form>
    </div>
  </div>
</template>

<script>
import ProviderSelect from '@/components/providerSelect/index'
import ApiPermission from '@/apis/permission'
import ApiProvider from '@/apis/provider'
import { accountValidator } from '@/utils/validators'

const initDialogForm = {
  name: '',
  phone: '',
  providerId: '',
  roleId: '',
  position: '' //职位
}
const formRules = {
  name: [{ required: true, message: '请输入员工姓名' }],
  phone: [{ required: true, validator: accountValidator }],
  providerId: [{ required: true, message: '请选择站点' }],
  roleId: [{ required: true, message: '请选择角色' }]
}
export default {
  name: 'personnelAddEdit',
  components: { ProviderSelect },
  data() {
    return {
      formRules,
      loading: false,
      listPersonnel: { ...initDialogForm },
      roleList: []
    }
  },
  props: {
    dialogInfo: {
      type: Object,
      required: true
    }
  },
  mounted() {
    this.listPersonnel = { ...this.initDialogForm, ...this.dialogInfo.personnelInfo }
    this.queryRoleList()
  },
  methods: {
    queryRoleList() {
      this.loading = true
      ApiPermission.roleListOrg({ orgId: this.$store.getters.orgId })
        .then((res) => {
          this.loading = false
          this.roleList = res.result
        })
        .catch((err) => {
          this.loading = false
          err.errMsg && this.$message.error(err.errMsg)
        })
    },
    tapCancel() {
      this.$emit('cancel')
    },
    tapSubmit() {
      // this.$log('点击确认提交')
      this.$refs['personnelForm'].validate((valid) => {
        if (valid) {
          // console.log(3333)
          let queryPromise = this.dialogInfo.isEdit ? ApiProvider.employeeUpdate : ApiProvider.employeeAdd
          this.loading = true
          queryPromise(this.listPersonnel)
            .then(() => {
              this.loading = false
              // this.
              this.$message.success(this.dialogInfo.isEdit ? '编辑成功' : '添加成功')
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

<style scoped lang="scss">
.personnel-add-edit-component {
  .el-input {
    width: 300px;
  }
  .el-select {
    width: 300px;
  }
}
</style>
