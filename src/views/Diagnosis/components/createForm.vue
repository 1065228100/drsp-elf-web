<template>
  <div class="diagnosis-process-create-component">
    <div class="form-container">
      <el-form label-width="160px" ref="diagnosisCreateRef" :model="params" :rules="formRules">
        <div class="create-order-content order-content">
          <FormInput
            prop="name"
            title="项目名称"
            placeholder="请输入排查项目名称"
            v-model="params.name"
            maxlength="30"
          />
          <FormSelect
            prop="customerTenantId"
            title="客户商"
            placeholder="请选择所属客户商"
            v-model="params.customerTenantId"
            :options="providerList"
            @change="customerChange"
          />
          <el-form-item prop="customerId" label="下单机构：">
            <el-cascader
              placeholder="请选择下单机构"
              v-model="params.customerId"
              :options="customerList"
              :props="{ checkStrictly: true }"
              clearable
            >
            </el-cascader>
          </el-form-item>
          <FormSelect
            prop="frequency"
            title="周期类别"
            v-model="params.frequency"
            :options="diagnosisTypeList"
            @change="timeToRange"
          />
          <FormDateRangePiceker prop="time" title="项目服务起止日期" v-model="params.time" />
          <FormInput type="textarea" :rows="4" title="备注" v-model="params.memo" maxlength="120" />
        </div>
      </el-form>
    </div>
  </div>
</template>
<script>
import ApiInspection from '@/apis/inspection'
import { FormSelect, FormInput, FormDateRangePiceker } from '@/components/form'
import { diagnosisTypeList, diagnosisCreateRules } from '../js/formdes'

export default {
  props: {
    modelList: {
      type: Array,
      default: () => []
    }
  },
  components: {
    FormSelect,
    FormInput,
    FormDateRangePiceker
  },
  data() {
    return {
      visible: false,
      diagnosisTypeList,
      params: {
        name: '',
        customerTenantId: '',
        frequency: '',
        customerId: '',
        time: [],
        memo: ''
      },
      formRules: diagnosisCreateRules,
      providerList: [], //客户商列表
      customerList: [], //下单机构列表
      isCreate: false //当前是否为创建
    }
  },
  created() {
    this.getCustomerServiceProviderList()
  },
  methods: {
    //合并参数，给使用该组件的编辑弹窗使用
    initParams(info) {
      this.params = {
        ...this.params,
        ...info
      }
      this.isCreate = true
      this.getTreeWithCustomerTenant()
      this.params.time = [info.beginTimeDesc, info.endTimeDesc]
    },
    //获取客户商列表
    async getCustomerServiceProviderList() {
      const res = await ApiInspection.getCustomerServiceProviderList({})
      const providerList = res.result || []
      providerList.forEach((v) => {
        v.label = v.name
        v.key = v.customerTenantId
      })
      this.providerList = providerList
    },
    //获取合同方树
    async getTreeWithCustomerTenant() {
      const res = await ApiInspection.getTreeWithCustomerTenant({
        customerTenantId: this.params.customerTenantId
      })
      const customerList = res.result || []
      function handleData(tree) {
        tree.forEach((v) => {
          v.label = v.name
          v.value = v.id
          delete v.disable
          v.disabled = !v.syncStatus
          if (v.children && v.children.length) {
            handleData(v.children)
          } else {
            v.children = null
          }
        })
        return tree
      }
      this.customerList = handleData(customerList)
    },

    //客户商改变事件
    //客户商改变事件
    customerChange() {
      this.params.customerId = ''
      this.getTreeWithCustomerTenant()
    },
    //排查周期改变事件
    timeToRange() {
      // if (![0, 1, 2, 3, 4].includes(e)) return this.params.time = []
      // const range = timeToRange(e)
      // this.params.time = range
    },

    create() {
      this.$refs['diagnosisCreateRef'].validate(async (valid) => {
        if (!valid) {
          this.$emit('onError')
          return false
        }
        const instance = this.$loading({
          text: '信息提交中，请稍等...',
          background: 'rgba(0, 0, 0, 0.2)'
        })
        const params = { ...this.params }
        if (Array.isArray(params.customerId)) {
          params.customerId = params.customerId[params.customerId.length - 1]
        }
        params.beginTime = params.time[0]
        params.endTime = params.time[1]
        params.source = 3
        delete params.time
        try {
          if (this.isCreate) {
            await ApiInspection.InspectionProjectModify(params)
            this.$message.success('编辑成功')
          } else {
            await ApiInspection.InspectionProjectCreate(params)
            this.$message.success('添加成功')
          }
          this.onCancel()
          instance && instance.close()
          this.$emit('onSuccess')
        } catch (err) {
          this.$emit('onError')
          instance && instance.close()
          err.errMsg && this.$message.error(err.errMsg)
        }
      })
    },
    onCancel() {
      this.params = {
        name: '',
        templateId: null,
        frequency: '',
        customerName: '',
        time: []
      }
      this.visible = false
    }
  }
}
</script>

<style lang="scss" scoped>
.create-page {
  padding: 0 0 60px;

  .page-title {
    height: 50px;
    line-height: 30px;
    padding: 10px 20px;
    font-size: 15px;
    font-weight: bold;
    border-bottom: 1px solid #ddd;
  }

  .form-container {
    padding: 20px;

    .content-title {
      padding-bottom: 20px;
      font-size: 16px;
      font-weight: bold;
    }
  }
}

.form-container {
  .el-form-item {
    max-width: 600px;

    .el-date-editor.el-input,
    .el-cascader {
      width: 100%;
    }

    .el-select {
      width: 100%;
    }
  }

  .el-form-item.auto-item {
    max-width: none;
  }
}
</style>

<style lang="scss">
.diagnosis-process-create-component {
  padding-right: 40px;

  .el-date-editor.el-input {
    width: 100%;
  }

  .el-range-editor,
  .el-select {
    width: 100%;
  }

  .center-footer {
    text-align: right;
  }
}
</style>
