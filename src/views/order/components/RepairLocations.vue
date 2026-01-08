<template>
  <div>
    <el-form size="normal" label-width="120px" ref="formParams" :model="formParams" :rules="formRules">
      <el-form-item label="网点名称:" prop="customerId">
        <!-- <customer-select v-model="formParams.customerId" @change="changeCustomer"/> -->
        <el-cascader
          filterable
          v-model="formParams.customerId"
          placeholder="请选择网点"
          ref="customerTree"
          :options="cascaderOptions"
          :props="cascaderProps"
          @change="changeCustomerTree"
        ></el-cascader>
      </el-form-item>
      <FormInput prop="contact" title="联系人" v-model="formParams.contact" />
      <FormInput prop="contactTel" title="联系电话" v-model="formParams.contactTel" />
      <!-- <FormInput prop="detailAddress" title="联系地址" v-model="formParams.detailAddress" /> -->
      <!-- 联系地址 -->
      <el-form-item label="联系地址：" prop="areaId">
        <area-selection
          class="area-selection"
          v-model="addressValue"
          :province-id.sync="formParams.provinceId"
          :city-id.sync="formParams.cityId"
          :area-id.sync="formParams.areaId"
        />
      </el-form-item>

      <el-form-item label="" prop="detailAddress">
        <el-input
          type="textarea"
          disabled
          placeholder="请选择联系地址"
          v-model="formParams.detailAddress"
          style="max-width: 350px !important"
        />
        <el-button
          icon="el-icon-plus"
          style="margin-top: 7px; margin-left: 5px"
          type="text"
          :disabled="!formParams.areaId"
          @click="selectPosition"
        >
          选择位置
        </el-button>
      </el-form-item>

      <!-- 地图弹窗 -->
      <el-dialog
        custom-class="settingDialog"
        title="位置信息"
        :visible.sync="showBindAddress"
        width="1000px"
        append-to-body
      >
        <bind-map-address
          ref="bindMapAddressRef"
          v-if="showBindAddress"
          :area-code="areaInfo && areaInfo.areaCode"
          :area-list="addressValue"
        />
        <span slot="footer">
          <!-- <el-form-item> -->
          <el-button type="primary" @click="confirmMapAddress" size="small">确定</el-button>
          <el-button @click="showBindAddress = false" size="small">取消</el-button>
          <!-- </el-form-item> -->
        </span>
      </el-dialog>
      <!-- 地图弹窗 -->
    </el-form>
    <!-- <el-dialog :visible.sync="contactInfo" :title="contactInfoType === 'add' ? '新增联系人' : '修改联系人'">
      <el-form label-width="120px" ref="contactItem" :model="contactParams" :rules="contactRules">
        <el-form-item label="联系人:" prop="name">
          <el-input v-model="contactParams.name" placeholder="请输入联系人" />
        </el-form-item>
        <el-form-item label="联系电话:" prop="tel">
          <el-input v-model="contactParams.tel" placeholder="请输入联系人电话" />
        </el-form-item>
        <el-form-item>
          <el-button @click="contactInfo = false">取消</el-button>
          <el-button type="primary" @click="tapSubmit">确定</el-button>
        </el-form-item>
        
      </el-form>
    </el-dialog> -->
  </div>
</template>

<script>
import BindMapAddress from '@/components/bindMapAddress/index'
import AreaSelection from '@/components/areaSelection/index'
import CustomerSelect from '@/components/customerSelect/index'
import { phoneValidator } from '@/utils/validators'
import ApiCustomer from '@/apis/customer'
import Utils from '@/utils'
import { FormSelect, FormInput } from '@/components/form'

function getRules() {
  return {
    contact: [{ required: true, message: '请输入联系人' }],
    contactTel: [
      { required: true, message: '请输入联系电话' },
      { pattern: /^1[3-9]\d{9}|\d{3,4}-\d{7,8}$/, message: '联系电话格式不正确', trigger: 'blur' }
    ],
    address: [
      {
        required: true,
        validator: (rules, value, callback) => {
          if (this.formParams.provinceId && this.formParams.cityId && this.formParams.areaId) {
            return callback()
          }
          return callback(new Error('请完整选择省市区'))
        }
      }
    ],
    detailAddress: [{ required: true, message: '请选择详细地址' }],
    areaId: [{ required: true, message: '请完整选择报修地址', trigger: ['change'] }],
    customerId: [{ required: true, message: '请选择客户' }]
  }
}

export default {
  name: 'handleCustomerInfo',
  components: { CustomerSelect, AreaSelection, FormInput, BindMapAddress },
  data() {
    let _this = this
    return {
      formRules: getRules.call(this),
      loading: false,
      contactAddress: '',
      customerList: [],
      contactInfo: false,
      contactInfoType: 'add', //判断是修改联系人还是添加联系人
      formParams: {
        customerId: '',
        contact: '',
        contactTel: '',
        provinceId: '',
        cityId: '',
        areaId: '',
        detailAddress: '' //详细地址
      },
      contactParams: {
        tel: '',
        name: '',
        id: ''
      },
      currentInfo: {},
      contactRules: {
        name: [{ required: true, message: '请输入联系人' }],
        tel: [{ required: true, validator: phoneValidator }]
      },
      cascaderProps: {
        emitPath: false,
        label: 'name',
        value: 'id',
        checkStrictly: true,
        disabled: 'disable'
      },
      cascaderOptions: [],
      showBindAddress: false,
      addressValue: ''
    }
  },
  created() {
    this.getCascaderOptions()
  },
  mounted() {},
  methods: {
    changeCustomerTree(value) {
      if (value) {
        this.$nextTick(() => {
          let node = this.$refs.customerTree.getCheckedNodes()[0].data
          this.changeCustomer(value, node)
        })
      }
    },
    async getCascaderOptions() {
      const { result } = await ApiCustomer.customerExtTree({ includeChildAll: true, source: this.source })
      //  ApiCustomer.customerExtTree({ includeChildAll: true, source: this.isBank ? 'bank' : 'provider' })
      this.cascaderOptions = result
      // this.filterEmptyChidren(this.cascaderOptions)
      // ApiCustomer.customerChildWithProvider()
      //   .then((res) => {
      //     this.cascaderOptions = res.result
      //     this.filterEmptyChidren(this.cascaderOptions)
      //   })
      //   .catch((err) => {
      //     err.errMsg && this.$message.error(err.errMsg)
      //   })
    },
    filterEmptyChidren(list) {
      list.forEach((v, i) => {
        v.disabled = v.disable
        if (!v.syncStatus) v.disabled = true
        if (v.children) {
          if (v.children.length == 0) {
            v.children = null
          } else {
            this.filterEmptyChidren(v.children)
          }
        }
      })
    },
    changeContactItem(name) {
      let { tel } = this.customerList.find((item) => item.name === name)
      this.formParams.contactTel = tel
    },
    tapSubmit() {
      this.$refs['contactItem'].validate((valid) => {
        if (valid) {
          ApiCustomer.customerCreateAndEdit(
            { ...this.contactParams, customerId: this.formParams.customerId },
            {
              url:
                this.contactInfoType === 'add'
                  ? '/drsp_elf/customer/contact/create'
                  : '/drsp_elf/customer/contact/modify'
            }
          )
            .then(() => {
              this.$message.success(`${this.contactInfoType === 'add' ? '添加成功' : '修改成功'}`)
              this.contactParams.name = ''
              this.contactParams.tel = ''
              this.contactInfo = false
              this.changeCustomer('', this.currentInfo)
            })
            .catch((err) => {
              err.errMsg && this.$message.error(err.errMsg)
            })
        }
      })
    },
    addContactInfo() {
      if (!this.formParams.customerId) {
        this.$message.error('请先选择客户')
        return
      }
      this.contactInfo = true
      this.contactInfoType = 'add'
    },
    editContactInfo(item) {
      this.contactParams.name = item.name
      this.contactParams.tel = item.tel
      this.contactParams.id = item.id
      this.contactInfo = true
      this.contactInfoType = 'edit'
    },
    deleteContactInfo(item) {
      this.$confirm(`此操作将永久删除${item.name}该联系人, 是否继续?`, '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        ApiCustomer.deleteCustomerItem({ id: item.id })
          .then(() => {
            this.$message.success('删除成功')
            this.changeCustomer('', this.currentInfo)
          })
          .catch((err) => {
            err.errMsg && this.$message.error(err.errMsg)
          })
      })
    },
    changeCustomer(item, node) {
      //存取node值
      this.currentInfo = node
      //拿到node回显值
      this.formParams = {
        ...this.formParams,
        provinceId: node.province + '',
        cityId: node.city + '',
        areaId: node.area + '',
        detailAddress: Utils.getDetailAddress(node.address),
        contact: node.contact,
        contactTel: node.contactTel
      }
      // this.formParams.provinceId = node.province + ''
      // this.formParams.cityId = node.city + ''
      // this.formParams.areaId = node.area + ''
      // this.formParams.detailAddress = Utils.getDetailAddress(node.address)
      // this.formParams.contact = node.contact
      // this.formParams.contactTel = node.contactTel
      if (this.formParams.customerId) {
        //另外需要请求下客户信息
        ApiCustomer.customerList({ customerId: this.formParams.customerId }).then((res) => {
          this.$log('provider', res)
          this.customerList = res.result || []
          this.customerList.unshift({ ...node, tel: node.contactTel, name: node.contact })
          if (item) {
            this.$emit('changeProvider', node.providerId, node, true)
          }
        })
      }
    },
    validationFormParams() {
      let data = null
      this.$refs['formParams'].validate((valid) => {
        if (valid) {
          data = {
            query: { ...this.formParams },
            contactAddress: this.contactAddress
          }
        }
        return null
      })
      return data
    },
    selectPosition() {
      this.showBindAddress = true
      this.$nextTick(() => {
        this.$refs.bindMapAddressRef.markerInfo = this.formParams.pointInfo
      })
    },
    //地图选择事件
    confirmMapAddress() {
      if (!this.$refs.bindMapAddressRef.markerInfo || !this.$refs.bindMapAddressRef.markerInfo.location) {
        this.$message.info('请地图选择具体地址')
        return
      }
      this.showBindAddress = false
      let { fullAddress, location } = this.$refs.bindMapAddressRef.markerInfo
      let lanLng = ''
      if (location) {
        lanLng = '(' + location.lng + ',' + location.lat + ')'
      }
      this.formParams.detailAddress = fullAddress //  + lanLng
      this.formParams.pointInfo = { fullAddress, location }
      this.$refs['formParams'].clearValidate()
    }
  }
}
</script>
<style scoped lang="scss">
.contact-box {
  display: flex;
  align-items: center;
}

.contact-item-box {
  display: flex;
  align-items: center;
  justify-content: space-between;
}
</style>
