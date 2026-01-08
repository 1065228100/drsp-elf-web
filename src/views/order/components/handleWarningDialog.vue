<template>
  <el-dialog
    title="处理告警"
    :visible.sync="currentDialogVisible"
    width="800px"
    custom-class="contentSettingDialog"
    :close-on-click-modal="false"
  >
    <div v-cLoading="loading">
      <el-form
        ref="warningOrderRef"
        :model="form"
        label-width="80px"
        :rules="formRules"
        size="small"
      >
        <el-form-item label="处理结果" prop="status">
          <el-radio-group v-model="form.status">
            <template v-for="result in handleResults">
              <el-radio :label="result.value" :key="result.value">{{ result.label }}</el-radio>
            </template>
          </el-radio-group>
        </el-form-item>
        <el-form-item v-if="isDispatch" label="上门时间" prop="visitTime">
          <el-date-picker
            v-model="form.visitTime"
            :picker-options="pickerOptions"
            type="date"
            placeholder="选择日期"
          />
        </el-form-item>
        <el-form-item v-if="isDispatch" label="客户名称">
          <el-input disabled :value="form.customerName"/>
        </el-form-item>
        <el-form-item v-if="isDispatch" label="联系人" prop="contact">
          <el-select
            v-model="form.contact"
            filterable
            allow-create
            default-first-option
            placeholder="请输入联系人"
            @change="changeContact"
          >
            <el-option
              v-for="item in contactList"
              :key="item.id"
              :label="item.name"
              :value="item.name"
            />
          </el-select>
        </el-form-item>
        <el-form-item v-if="isDispatch" label="联系电话" prop="contactTel">
          <el-input placeholder="请输入联系电话" v-model="form.contactTel"/>
        </el-form-item>
        <el-form-item v-if="isDispatch" label="维修地址" prop="address">
          <area-selection
            :province-id.sync="form.province"
            :city-id.sync="form.city"
            :area-id="form.area"
            v-model="contactAddress"
            disabled
          />
        </el-form-item>
        <el-form-item v-if="isDispatch" prop="detailAddress">
          <el-input v-model="form.detailAddress" placeholder="请输入详细地址"/>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" size="small" @click="handleWarning">确定</el-button>
          <el-button size="small" plain @click="$emit('onClose')">取消</el-button>
        </el-form-item>
      </el-form>
    </div>
  </el-dialog>
</template>

<script>
import ApiWarning from '@/apis/warning'
import ApiCustomer from '@/apis/customer'
import RepairDispatch from './repairDispatch'
import UtilsTool from '@/utils/tool'
import Utils from '@/utils'
import AreaSelection from '@/components/areaSelection/index'
import { phoneValidator } from '@/utils/validators'

const handleResults = [
  {
    value: '2',
    label: '报修(一键派单)'
  },
  {
    value: '1',
    label: '忽略(关闭 无需解决)'
  },
  {
    value: '4',
    label: '误报(系统误报 无需解决)'
  }
]

function getFormRules() {
  return {
    status: [{ required: true, message: '请选择' }],
    visitTime: [{ required: true, message: '请选择上门时间' }],
    contact: [{ required: true, message: '请输入联系人' }],
    contactTel: [{ required: true, validator: phoneValidator }],
    detailAddress: [{ required: false }]
  }
}

export default {
  name: 'handleWarningDialog',
  components: { AreaSelection, RepairDispatch },
  props: {
    dialogVisible: Boolean,
    rowData: Object
  },

  computed: {
    currentDialogVisible: {
      set(val) {
        this.$emit('update:dialogVisible', val)
      },
      get() {
        return this.dialogVisible
      }
    },
    isDispatch() {
      return this.form.status === '2'
    }
  },
  data() {
    return {
      loading: false,
      handleResults,
      contactAddress: '',
      formRules: getFormRules.call(this),
      form: {
        status: '2',
        visitTime: '',
        customerName: '',
        customerId: '',
        contact: '',
        contactTel: '',
        province: '',
        city: '',
        area: '',
        detailAddress: ''
      },
      contactList: [],
      pickerOptions: {
        //范围一个月内
        disabledDate: UtilsTool.beforeCurrentDay
      }
    }
  },
  mounted() {
    this.$log('this.rowData', this.rowData)
    this.queryCustomerDetail()
  },
  methods: {
    queryCustomerDetail() {
      this.loading = true
      ApiCustomer.bankCustomerDetail({ customerId: this.rowData.customerId })
        .then((res) => {
          res = res || {}
          this.loading = false
          //处理数据
          this.form.customerId = res.id
          this.form.customerName = res.name
          this.form.province = res.province
          this.form.city = res.city
          this.form.area = res.area
          this.form.detailAddress = Utils.getDetailAddress(res.address)
        })
        .catch((err) => {
          this.loading = false
          err.errMsg && this.$message.error(err.errMsg)
        })
    },
    changeContact(name) {
      let person = this.contactList.find((item) => item.name === name)
      if (person) {
        this.form.contactTel = person.phone
      }
    },
    verify() {
      let formValid
      if (this.isDispatch) {
        this.$refs['warningOrderRef'].validate((valid) => {
          formValid = !!valid
        })
      } else {
        this.$refs['warningOrderRef'].validateField('status', (valid) => {
          formValid = !valid
        })
      }

      return formValid
    },
    handleWarning() {
      if (!this.verify()) {
        return
      }
      const queryParams = {
        id: this.rowData.id,
        mac: this.rowData.mac,
        faultCode: this.rowData.faultCode,
        ...this.form
      }
      queryParams.provinceInfo = this.contactAddress[0]
      queryParams.cityInfo = this.contactAddress[1]
      queryParams.areaInfo = this.contactAddress[2]

      this.loading = true

      ApiWarning.handleWarning(queryParams)
        .then(() => {
          this.loading = false
          this.$message.success('告警成功')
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

<style scoped></style>
