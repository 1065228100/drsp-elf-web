<template>
  <div class="monitor-process-create-component">
    <div class="form-container" v-cLoading="loading">
      <el-form label-width="140px" ref="monitorCreateRef" :model="formParams" :rules="formRules">
        <div class="create-order-content order-content">
          <el-form-item label="项目名称：" prop="name">
            <el-input placeholder="请输入项目名称" v-model="formParams.name"/>
          </el-form-item>
          <el-form-item label="巡检内容：" prop="templateId">
            <el-select clearable v-model="formParams.templateId" placeholder="请选择巡检内容">
              <el-option
                v-for="(item, index) in modelList"
                :key="index"
                :label="item.name"
                :value="item.id"
              />
            </el-select>
          </el-form-item>
          <el-form-item label="合同方：" prop="customerName">
            <el-input clearable v-model="formParams.customerName" placeholder="请输入合同方"/>
          </el-form-item>
          <el-form-item label="合同起止时间：" prop="timeRange">
            <el-date-picker
              type="daterange"
              v-model="formParams.timeRange"
              range-separator="至"
              start-placeholder="开始日期"
              end-placeholder="结束日期"
            />
          </el-form-item>
        </div>
      </el-form>
    </div>
    <div slot="footer" class="dialog-footer center-footer">
      <el-button type="primary" @click="create()" v-if="!editCurrentTemplate">保存</el-button>
      <el-button type="primary" @click="edit()" v-if="editCurrentTemplate">保存</el-button>
      <el-button @click="onCancel">取消</el-button>
    </div>
  </div>
</template>

<script>
import ApiProcess from '@/apis/process'
import ApiCustomer from '@/apis/customer'
import TreeTransfer from './treeTransfer'
import CustomerSelect from '@/components/customerSelect/index'

function getRules() {
  return {
    name: [{ required: true, message: '请输入项目名称', trigger: 'blur' }],
    templateId: [{ required: true, message: '请选择巡检内容', trigger: 'blur' }],
    customerName: [{ required: true, message: '请输入合同方', trigger: 'blur' }],
    timeRange: [{ required: true, message: '请选择起止时间', trigger: 'blur' }]
  }
}

const frequency = [{ label: '巡检季度', value: 1 }]

export default {
  props: {
    editCurrentTemplate: Boolean,
    operatingRow: Object,
    modelList: {
      type: Array,
      default: () => []
    }
  },
  components: {
    TreeTransfer,
    CustomerSelect
  },
  data() {
    return {
      frequency,
      loading: false,
      formParams: {
        name: '',
        orderModel: 3,
        customerId: '',
        childCustomer: [],
        beginTime: '',
        endTime: '',
        frequency: 1,
        timeRange: [],
        templateId: null,
        customerName: ''
      },
      customers: [],
      customerPath: [],
      childCustomers: [],
      formRules: getRules.call(this)
    }
  },
  mounted() {
    if (this.editCurrentTemplate) {
      this.initEditData()
    }
  },
  beforeDestroy() {
    this.resetForm()
    this.onClose()
  },
  methods: {
    initEditData() {
      this.formParams.name = this.operatingRow.name
      this.formParams.templateId = this.operatingRow.templateId
      this.formParams.customerName = this.operatingRow.customerName
      this.formParams.beginTime = this.operatingRow.beginTime
      this.formParams.endTime = this.operatingRow.endTime
      this.$set(this.formParams, 'timeRange', [Number(this.operatingRow.beginTime), Number(this.operatingRow.endTime)])
      setTimeout(() => {
        this.$refs.monitorCreateRef.clearValidate()
      },100)
    },
    getCustomerInfo() {
      return ApiCustomer.customerTreeWithProvider()
        .then((res) => {
          this.customers = this.handleCustomerTree(res.result)
        })
        .catch((err) => {
          this.pageLoading = false
          err.errMsg && this.$message.error(err.errMsg)
        })
    },
    handleCustomerTree(treeList) {
      if (!treeList || !treeList.length) {
        return treeList
      }

      return treeList.map((item, index) => {
        const children = this.handleCustomerTree(item.children)
        return { ...item, label: item.name, value: index, children }
      })
    },
    handleCustomerInitialChange(customerId) {
      this.formParams.customerId = customerId
      this.childCustomers = this.$refs['customerSelect'].getCustomerList()
    },
    handleCustomerChange(customerId) {
      this.formParams.customerId = customerId || ''
      this.formParams.childCustomer = []
      this.childCustomers = this.$refs['customerSelect'].getCustomerList()
    },
    handleChildCustomerChange(selected) {
      this.formParams.childCustomer = selected
    },
    onClose() {
      this.$emit('close')
    },
    onCancel() {
      this.onClose()
    },
    create() {
      this.$refs['monitorCreateRef'].validate((valid) => {
        if (valid) {
          const params = this.formParams
          params.beginTime = params.timeRange[0]
          params.endTime = params.timeRange[1]
          params.childCustomerIds = params.childCustomer.map((item) => item.id)
          params.childCustomerIds.push(params.customerId)
          delete params.timeRange
          delete params.orderModel
          delete params.childCustomer
          this.pageLoading = true
          ApiProcess.maintainCreate(params)
            .then(() => {
              this.$emit('confirm')
              this.onClose()
              this.pageLoading = false
              this.$message.success('添加成功')
            })
            .catch((err) => {
              this.pageLoading = false
              err.errMsg && this.$message.error(err.errMsg)
            })
        }
      })
    },
    edit() {
      this.$refs['monitorCreateRef'].validate((valid) => {
        if (valid) {
          const params = this.formParams
          params.beginTime = params.timeRange[0]
          params.endTime = params.timeRange[1]
          params.childCustomerIds = params.childCustomer.map((item) => item.id)
          if (params.childCustomerIds.indexOf(params.customerId) === -1) {
            params.childCustomerIds.push(params.customerId)
          }
          params.id = this.operatingRow.id
          delete params.timeRange
          delete params.orderModel
          delete params.childCustomer

          this.pageLoading = true
          ApiProcess.maintainEdit(params)
            .then(() => {
              this.pageLoading = false
              this.$message.success('修改成功')
              this.onClose()
              this.$emit('confirm')
            })
            .catch((err) => {
              this.pageLoading = false
              err.errMsg && this.$message.error(err.errMsg)
            })
        }
      })
    },
    resetForm() {
      this.formParams.name = ''
      this.formParams.orderModel = 3
      this.formParams.customerId = ''
      this.formParams.childCustomer = []
      this.formParams.beginTime = ''
      this.formParams.endTime = ''
      this.formParams.frequency = 1
      this.formParams.timeRange = []
      // this.$refs['monitorCreateRef'].resetFields()
    }
  }
}
</script>

<style lang="scss" scoped>
.input-row {
  width: 400px;
}
</style>

<style lang="scss">
.monitor-process-create-component {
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
