<!--
 * @Author: JPF 1065228100@qq.com
 * @Date: 2024-11-14 15:55:37
 * @LastEditors: git config user.name 
 * @LastEditTime: 2024-11-25 09:46:51
 * @Description: 新建收款单弹窗
-->
<template>
  <el-dialog
    custom-class="contentSettingDialog"
    :visible.sync="visible"
    :title="title"
    width="600px"
    :before-close="handleClose"
    :close-on-click-modal="false"
    :close-on-press-escape="false"
  >
    <el-form ref="form" style="width: 507px" :model="form" :rules="rules" :label-width="labelWidth">
      <el-form-item label="收款标题：" prop="receiptTitle">
        <el-input clearable :disabled="receiptStatus !== 0" v-model="form.receiptTitle" placeholder="请输入收款标题" />
      </el-form-item>
      <el-form-item label="客户名称：" prop="customerTenantId">
        <el-select
          :disabled="hasOrderList"
          class="full-width"
          clearable
          v-model="form.customerTenantId"
          placeholder="请选择客户商"
          @change="getCustomerTree"
          filterable
        >
          <el-option
            v-for="(item, index) in providerList"
            :key="index"
            :label="item.name"
            :value="item.customerTenantId"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="客户商机构范围：" prop="customerId">
        <el-cascader
          :disabled="hasOrderList"
          class="full-width"
          clearable
          placeholder="请选择客户商机构范围"
          :show-all-levels="false"
          ref="selectContractCustomer"
          v-model="form.customerId"
          :props="{ label: 'name', checkStrictly: true, value: 'id', emitPath: false }"
          :options="clientStations"
          @change="selectContractCustomer"
        />
      </el-form-item>
      <el-form-item label="备注：">
        <el-input
          :disabled="receiptStatus !== 0"
          type="textarea"
          maxlength="120"
          v-model="form.memo"
          placeholder="请输入备注信息"
        />
      </el-form-item>
      <el-form-item label="收款工单类型：" prop="receiptType">
        <el-radio-group v-model="form.receiptType">
          <el-radio label="REPAIR_PROJECT">维修工程类</el-radio>
          <el-radio label="INSPECT">巡检任务类</el-radio>
        </el-radio-group>
      </el-form-item>
      <el-form-item label="所属服务站点：">
        <el-input placeholder="默认带出当前服务站（不可修改）" disabled v-model="form.providerName" />
      </el-form-item>
    </el-form>

    <span slot="footer" class="dialog-footer">
      <el-button @click="handleCancel">取消</el-button>
      <el-button type="primary" @click="handleConfirm">确定</el-button>
    </span>
  </el-dialog>
</template>

<script>
import ApiInspection from '@/apis/inspection'
import ApiUser from '@/apis/user'
export default {
  name: 'ReceiptDialog',
  props: {
    visible: {
      type: Boolean,
      default: false
    },
    title: {
      type: String,
      default: '新建收款单'
    },
    hasOrderList: {
      type: Boolean,
      default: false
    },
    receiptStatus: {
      default: 0
    }
  },
  data() {
    return {
      form: {
        receiptTitle: '',
        customerTenantId: '',
        customerId: '',
        memo: '',
        providerId: '',
        providerName: '',
        receiptType: 'REPAIR_PROJECT' // 默认选中维修工程类
      },
      labelWidth: '130px',
      providerList: [], // 客户商下拉列表
      clientStations: [], // 网点
      rules: {
        receiptTitle: [{ required: true, message: '请输入收款标题', trigger: 'blur' }],
        customerTenantId: [{ required: true, message: '请选择客户商', trigger: 'change' }],
        customerId: [{ required: true, message: '请选择客户商机构范围', trigger: 'change' }],
        receiptType: [{ required: true, message: '请选择收款工单类型', trigger: 'change' }]
      }
    }
  },
  created() {
    this.getUserInfo() // 获取用户信息
    this.getCustomerServiceProviderList() // 获取客户商列表
  },
  methods: {
    // 获取用户信息
    async getUserInfo() {
      try {
        const { orgName, orgId } = await ApiUser.userInfo()
        this.form.providerId = orgId
        this.form.providerName = orgName
      } catch (error) {
        error.errMsg && this.$message.error(error.errMsg)
      }
    },

    /**
     * 选择客户商机构范围 回显id
     * @returns {Promise<void>}
     */
    async selectContractCustomer(val) {
      const nodeList = this.$refs.selectContractCustomer.getCheckedNodes()
      if (nodeList.length > 0) {
        console.log(nodeList[0].data)
        // if (val) {
        //   }
        console.log(this.form)
      }
    },
    // 合同方
    async getCustomerTree() {
      // 清空
      this.$set(this.form, 'customerId', '') // 客户商机构范围
      if (!this.form.customerTenantId) {
        return
      }
      this.getTreeWithCustomerTenant()
    },
    async getTreeWithCustomerTenant() {
      try {
        const res = await ApiInspection.getTreeWithCustomerTenant({
          customerTenantId: this.form.customerTenantId
        })
        //  res.result递归循环 将syncStatus为true 设置为disabled取反
        function toggleDisabledOnSyncStatusTrue(items) {
          items.forEach((item) => {
            if (!item.syncStatus) {
              item.disabled = true // 如果syncStatus为false，disabled=true
            }
            if (Array.isArray(item.children)) {
              toggleDisabledOnSyncStatusTrue(item.children) // 递归处理子项
            }
          })
        }
        toggleDisabledOnSyncStatusTrue(res.result)
        this.clientStations = res.result
      } catch (error) {
        this.$message.error(error.errMsg)
      }
    },
    /**
     * 获取客户商列表
     * @returns {Promise<void>}
     */
    async getCustomerServiceProviderList() {
      try {
        const { result } = await ApiInspection.getCustomerServiceProviderList({})
        this.providerList = result
      } catch (error) {
        this.$message.error(error.errMsg)
      }
    },

    handleClose() {
      this.$emit('update:visible', false)
      this.$refs.form.resetFields()
    },
    handleCancel() {
      this.$emit('update:visible', false)
      this.$refs.form.resetFields()
    },
    handleConfirm() {
      this.$refs.form.validate((valid) => {
        if (valid) {
          // 在这里处理确认逻辑
          this.$emit('success', this.form)
        }
      })
    }
  }
}
</script>

<style scoped>
.dialog-footer {
  text-align: right;
}
.full-width {
  width: 100%;
}
</style>
