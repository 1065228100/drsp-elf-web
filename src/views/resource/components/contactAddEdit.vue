<template>
  <div class="contact-add-edit-component" v-cLoading="loading">
    <div class="form-box">
      <el-form label-width="120px" size="small">
        <el-form-item label="联系人:" prop="contact">
          <el-input :disabled="dialogInfo.isEdit" v-model="listContact.name" placeholder="请输入" />
        </el-form-item>
        <el-form-item label="联系电话:" prop="phone">
          <el-input :disabled="dialogInfo.isEdit" v-model="listContact.phone" placeholder="请输入" />
        </el-form-item>
        <el-form-item label="所在组织:" prop="customerId">
          <customer-select v-model="listContact.customerId" />
        </el-form-item>
        <el-form-item label="职位:" prop="position">
          <el-input v-model="listContact.position" placeholder="请输入" />
        </el-form-item>
        <el-form-item>
          <el-button type="default" @click="tapCancel">取消</el-button>
          <el-button type="primary" @click="tapSubmit">确定</el-button>
        </el-form-item>
      </el-form>
    </div>
  </div>
</template>

<script>
import CustomerSelect from '../../../components/customerSelect/index'
import ApiCustomer from '@/apis/customer'

const initContact = {
  name: '', //联系人
  phone: '', //联系电话
  customerId: '', //所在组织
  position: '', //职位
  customerName: ''
}
export default {
  name: 'contactAddEdit',
  components: { CustomerSelect },
  data() {
    return {
      loading: false,
      listContact: { ...initContact }
    }
  },
  props: {
    dialogInfo: {
      type: Object,
      required: true
    }
  },
  mounted() {
    this.listContact = { ...this.listContact, ...this.dialogInfo.contactInfo }
  },
  methods: {
    tapCancel() {
      this.$emit('cancel')
    },
    tapSubmit() {
      //点击确认
      let queryPromise
      if (this.dialogInfo && this.dialogInfo.isEdit) {
        queryPromise = ApiCustomer.customerContactUpdate
      } else {
        queryPromise = ApiCustomer.customerContactAdd
      }
      this.loading = true
      queryPromise(this.listContact)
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
  }
}
</script>

<style lang="scss">
.contact-add-edit-component {
  .el-select {
    width: 100%;
  }
}
</style>
