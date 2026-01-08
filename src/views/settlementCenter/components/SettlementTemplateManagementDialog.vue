<!--  编辑，详情，新弹框  -->
<template>
  <el-dialog
    class="settlement-template-management-dialog"
    :title="title"
    :visible.sync="isShow"
    :width="width"
    custom-class="contentSettingDialog"
    @close="onCancel"
  >
    <el-form :model="ruleForm" :rules="rules" ref="ruleForm" label-width="160px">
      <FormInput
        style="width: 460px"
        title="结算模板名称"
        v-model="ruleForm.name"
        :disabled="disabled"
        placeholder="请输入结算模板名称"
        prop="name"
        size="small"
      />

      <el-form-item label="适用客户商：" prop="customerTenantId">
        <el-select
          style="width: 300px"
          :disabled="isDisableCustomerTenantId"
          clearable
          size="small"
          v-model="ruleForm.customerTenantId"
          placeholder="请选择适用客户商"
          filterable
          @change="getCustomerTree"
        >
          <el-option
            v-for="(item, index) in providerList"
            :key="index"
            :label="item.name"
            :value="item.customerTenantId"
          />
        </el-select>
      </el-form-item>

      <el-form-item label="客户商机构范围：" prop="contractCustomer">
        <el-cascader
          style="width: 300px"
          clearable
          size="small"
          :disabled="disabled"
          :placeholder="!ruleForm.customerTenantId ? '请先选择适用客户商' : '请选择客户商机构范围'"
          :show-all-levels="false"
          ref="selectContractCustomer"
          v-model="ruleForm.contractCustomer"
          :props="{ label: 'name', checkStrictly: true, value: 'id' }"
          :options="clientStations"
          @change="selectContractCustomer"
        />
      </el-form-item>

      <el-form-item label="是否设为默认：" prop="defaulted">
        <el-switch v-model="ruleForm.defaulted" :disabled="disabled" :active-value="1" :inactive-value="0" />
      </el-form-item>

      <el-form-item label="适用辖内服务站点：" prop="providerIds">
        <el-cascader
          v-model="ruleForm.providerIds"
          size="small"
          :show-all-levels="false"
          :options="options"
          style="width: 300px"
          :props="props"
          clearable
        />
      </el-form-item>

      <el-form-item label="是否启用：" prop="state">
        <el-switch
          v-model="ruleForm.state"
          :disabled="disabled || !initialized"
          :active-value="1"
          :inactive-value="0"
        />
      </el-form-item>

      <el-form-item label="备注：" prop="memo">
        <el-input
          type="textarea"
          :disabled="disabled"
          style="width: 300px"
          :rows="5"
          maxlength="500"
          show-word-limit
          v-model="ruleForm.memo"
          placeholder="请输入备注"
        />
      </el-form-item>
    </el-form>
    <div slot="footer" class="dialog-footer" v-if="!disabled">
      <el-button @click="onCancel" size="small">取 消</el-button>
      <el-button type="primary" @click="onConfirm" size="small" :loading="loading">确 定</el-button>
    </div>
  </el-dialog>
</template>

<script>
import { FormInput, FormSelect } from '@/components/form'
import { SettlementTemplateManagementRules } from '../formdes'
import ApiInspection from '@/apis/inspection'
import ApiCustomer from '@/apis/customer'
import _ from 'lodash'
import { updateSettlementTemplate, addSettlementTemplate } from '@/apis/settlementCenter'
import { getSettlementTemplateDetail } from '@/apis/settlementCenter'

export default {
  name: 'SettlementTemplateManagementDialog',
  components: {
    FormInput,
    FormSelect
  },
  props: {
    title: {
      type: String
    },
    width: {
      type: String,
      default: '500px'
    },
    // 是否禁用`
    disabled: {
      type: Boolean,
      default: false
    },
    // 是否禁用适用客户商
    isDisableCustomerTenantId: {
      type: Boolean,
      default: false
    },
    visible: {
      type: Boolean,
      default: false
    },
    providerList: {
      type: Array,
      default: () => []
    },
    id: {
      type: String
    }
  },
  data() {
    return {
      rules: SettlementTemplateManagementRules, // 表单校验规则
      ruleForm: {
        name: '', // 结算模板名称
        customerTenantId: '', // 适用客户商id
        contractCustomer: '', // 客户商机构范围
        customerOrgId: '', // 客户商机构范围id
        state: 0, // 是否启用
        defaulted: 0, // 是否设为默认
        memo: '' // 备注
      }, // 表单
      clientStations: [], // 客户商机构范围列表
      initialized: false, // 没有初始化的不能启用
      loading: false, // 确定按钮加载loading
      props: { multiple: true, label: 'name', value: 'id', checkStrictly: true },
      options: [] // 适用辖内服务站
    }
  },
  watch: {
    id: {
      async handler(value) {
        if (!value) {
          return
        }
        await this.getTreeData()
        await this.getDetail(value)
      },
      immediate: true
    }
  },
  mounted() {
    this.getTreeData()
  },
  computed: {
    isShow: {
      get() {
        return this.visible
      },
      set(value) {
        this.$emit('update:visible', value)
      }
    }
  },
  methods: {
    async getTreeData() {
      if (this.options.length) {
        return
      }
      const { result } = await ApiCustomer.providerChildTree({})
      this.options = result || []
    },
    async getDetail(id) {
      const res = await getSettlementTemplateDetail(id)
      const data = res.template || {}
      const ids = data.providerIds || []
      const providerIds = ids.map((id) => this.getParentsById(this.options, `${id}`))
      this.ruleForm = {
        name: data.name, // 结算模板名称
        customerTenantId: data.customerTenantId, // 适用客户商id
        contractCustomer: [], // 客户商机构范围
        customerOrgId: data.customerOrgId, // 客户商机构范围id
        state: data.state, // 是否启用
        defaulted: data.defaulted, // 是否设为默认
        memo: data.memo, // 备注
        providerIds // 适用辖内服务站
      }
      this.initialized = data.initialized
      await this.getCustomerTree()
      this.ruleForm.contractCustomer = this.getParentsById(this.clientStations, data.customerOrgId)
      this.ruleForm.customerOrgId = data.customerOrgId
    },
    // 获取某一项的所有父节点的label值 list为树形结构的数据 id为回显节点的标识
    getParentsById(list, id) {
      for (let i in list) {
        if (list[i].id === `${id}`) {
          //这里的list[i].id中的id根据你的需求可进行改变
          //查询到就返回该数组对象的value
          return [list[i].id]
        }
        if (list[i].children) {
          let node = this.getParentsById(list[i].children, `${id}`)
          if (node !== undefined) {
            //查询到把父节把父节点加到数组前面
            node.unshift(list[i].id)
            return node
          }
        }
      }
    },
    /**
     * 点击取消
     */
    onCancel() {
      this.ruleForm = {
        name: '', // 结算模板名称
        customerTenantId: '', // 适用客户商id
        contractCustomer: '', // 客户商机构范围
        customerOrgId: '', // 客户商机构范围id
        state: 0, // 是否启用
        defaulted: 0, // 是否设为默认
        memo: '' // 备注
      }
      this.$nextTick(() => {
        this.$refs.ruleForm.clearValidate()
        this.isShow = false
        this.$emit('cancel')
      })
    },
    onConfirm() {
      this.$refs.ruleForm.validate(async (valid) => {
        if (!valid) {
          return
        }
        try {
          let params = _.cloneDeep(this.ruleForm)
          const providerIdList =
            (this.ruleForm.providerIds && this.ruleForm.providerIds.length)
              ? this.ruleForm.providerIds.filter((item) => item).map((item) => item[item.length - 1])
              : []
          delete params.contractCustomer
          this.loading = true
          if (this.id) {
            try {
              const res = await updateSettlementTemplate({ ...params, id: this.id, providerIds: providerIdList })
              this.$message.success(res.msg || '修改成功！')
              this.$emit('confirm')
              this.onCancel()
            } catch (e) {
              this.$message.error(e.errMsg || '修改失败！')
            }
          } else {
            try {
              const res = await addSettlementTemplate({ ...params, providerIds: providerIdList })
              this.$message.success(res.msg || '新增结算模板成功！')
              this.$emit('confirm')
              this.onCancel()
            } catch (e) {
              this.$message.error(e.errMsg || '新增结算模板失败！')
            }
          }
          this.loading = false
        } catch (e) {
          this.$message.error(this.id ? e.errMsg || '修改失败！' : e.errMsg || '新增结算模板失败！')
        }
      })
    },
    // 合同方
    async getCustomerTree() {
      // 清空
      this.$set(this.ruleForm, 'customerOrgId', '') // 客户商机构范围
      this.$set(this.ruleForm, 'contractCustomer', '') // 客户商机构范围
      if (!this.ruleForm.customerTenantId) {
        return
      }
      try {
        const res = await ApiInspection.getTreeWithCustomerTenant({
          customerTenantId: this.ruleForm.customerTenantId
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
     * 选择客户商机构范围 回显id
     * @returns {Promise<void>}
     */
    async selectContractCustomer() {
      const nodeList = this.$refs.selectContractCustomer.getCheckedNodes()
      if (nodeList.length > 0) {
        await this.getCustomerPointList(nodeList.at(0).data.id)
        this.$set(this.ruleForm, 'customerOrgId', nodeList[0].data.id || '')
      }
    },
    // 网点
    async getCustomerPointList(customerId) {
      try {
        const res = await ApiInspection.getCustomerAllTree({ customerId })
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
        this.serviceSiteList = res.result
      } catch (error) {
        this.$message.error(error.errMsg)
      }
    }
  }
}
</script>

<style scoped lang="scss">
.settlement-template-management-dialog {
  /deep/ .el-form-item__label,
  /deep/ .el-form-item__content {
    line-height: 32px;
  }
}
</style>
