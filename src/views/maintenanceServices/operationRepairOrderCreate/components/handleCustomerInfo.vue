<template>
  <div>
    <el-form
      :disabled="source != 0"
      size="normal"
      label-width="130px"
      ref="formParams"
      :model="formParams"
      :rules="formRules"
    >
      <el-form-item label="报修机构：" prop="customerId">
        <provider-select
          :disabled="isReadyConfirm"
          style="width: 100%"
          v-model="formParams.customerId"
          @change="changeProvider"
          :provideData="true"
          placeholder="请选择报修机构"
        />
      </el-form-item>
      <el-form-item label="报修人：" prop="contact">
        <el-input v-model="formParams.contact" placeholder="请输入报修人" />
      </el-form-item>
      <el-form-item label="报修电话：" prop="contactTel">
        <el-input v-model="formParams.contactTel" placeholder="请输入报修电话" :max="20" />
      </el-form-item>
      <!-- <el-form-item label="报修地址：" prop="detailAddress">
        <el-input v-model="formParams.detailAddress" placeholder="请输入报修地址" />
      </el-form-item> -->
      <el-form-item label="报修地址：" prop="areaId">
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
          style="max-width: 250px !important"
        />
        <el-button
          icon="el-icon-plus"
          style="margin-top: 7px; margin-left: 5px"
          type="text"
          :disabled="!formParams.areaId || source != 0"
          @click="selectPosition"
        >
          选择位置
        </el-button>
      </el-form-item>
      <!-- <el-form-item label="所属服务商：" prop="customerId">
        <provider-select style="width: 100%" v-model="formParams.customerId" @change="changeProvider" :provideData="true"
          placeholder="请选择服务商" />
      </el-form-item> -->
      <FormSelect
        title="所属服务商"
        placeholder="请选择服务商"
        prop="tenantId"
        v-model="formParams.tenantId"
        :options="serviceProviderList"
        @change="changeTenantId(formParams.tenantId, true)"
      >
      </FormSelect>
    </el-form>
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
  </div>
</template>

<script>
import AreaSelection from '@/components/areaSelection/index'
import ApiUser from '@/apis/user'
import ApiFilingApply from '@/apis/filingApply'
import Utils from '@/utils'
import ProviderSelect from '@/components/providerSelect/index'
import { FormSelect, FormInput } from '@/components/form'
import BindMapAddress from '@/components/bindMapAddress/index'
function getRules() {
  return {
    customerId: [{ required: true, message: '请选择报修机构' }],
    contact: [{ required: true, message: '请输入报修人' }],
    contactTel: [
      { required: true, message: '请输入联系电话' },
      { pattern: /^1[3-9]\d{9}|\d{3,4}-\d{7,8}$/, message: '报修电话格式不正确', trigger: 'blur' }
    ],
    detailAddress: [{ required: true, message: '请输入报修地址' }],
    areaId: [{ required: true, message: '请完整选择报修地址', trigger: ['change'] }],
    tenantId: [{ required: true, message: '请选择所属服务商' }]
  }
}

export default {
  name: 'handleCustomerInfo',
  components: { ProviderSelect, FormSelect, AreaSelection, BindMapAddress },
  props: ['isReadyConfirm', 'source'],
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
        detailAddress: '',
        provinceId: '',
        cityId: '',
        areaId: '',
        tenantId: ''
      },
      currentInfo: {},
      isValid: false,
      userInfo: {},
      serviceProviderList: [], //服务商列表
      showBindAddress: false,
      addressValue: ''
    }
  },
  computed: {
    areaInfo() {
      if (this.addressValue && this.addressValue.length === 3) {
        return this.addressValue[1]
      }
      return null
    }
  },
  mounted() {
    this.getUserInfo()
  },
  methods: {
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
      this.formParams.detailAddress = fullAddress // + lanLng
      this.formParams.pointInfo = { fullAddress, location }
      this.$refs['formParams'].clearValidate()
    },
    selectPosition() {
      this.showBindAddress = true
      this.$nextTick(() => {
        this.$refs.bindMapAddressRef.markerInfo = this.formParams.pointInfo
      })
    },
    changeTenantId(e, change, orgId) {
      // this.serviceProviderList.find((v) => {
      //   if (v.key === e) {
      //     this.$emit('queryServiceSceneList', v.id, change, orgId)
      //   }
      // })
    },
    async getUserInfo() {
      const res = await ApiUser.userInfo()
      this.userInfo = res
      //更改为拿去当前用户的姓名和电话
      this.formParams.contact = this.userInfo.name
      this.formParams.contactTel = this.userInfo.phone
    },
    async getExternalServiceProvider(orgId, sceneId, change) {
      if (change) this.formParams.tenantId = ''

      const data = await ApiFilingApply.externalServiceProvider({ orgId, sceneId })
      if (data && data.length) {
        data.forEach((v) => {
          v.key = v.providerTenantId || v.id
          v.label = v.name
        })

        this.serviceProviderList = data || []
        if (this.serviceProviderList.length && this.serviceProviderList.length == 1) {
          if (!this.formParams.tenantId) {
            this.formParams.tenantId = data && data.length ? data[0].key : ''
            // if (this.formParams.tenantId) {
            //   const _arr = data.find(v => v.key === this.formParams.tenantId)
            //   if (!_arr) this.formParams.tenantId = ''
            // }
          }
          //   // this.changeTenantId(this.formParams.tenantId, false, orgId)
        }
      }
    },
    changeProvider(value, node) {
      if (value) {
        this.formParams.detailAddress = Utils.getDetailAddress(node.address)
        //2024-05-10更改逻辑，不再从机构中拿报修人和报修电话
        // this.formParams.contact = node.adminName
        // this.formParams.contactTel = node.adminContactTel
        //更改为拿去当前用户的姓名和电话
        this.formParams.contact = this.userInfo.name
        this.formParams.contactTel = this.userInfo.phone
        this.formParams.provinceId = node.province
        this.formParams.cityId = node.city
        this.formParams.areaId = node.area
        this.formParams.orgId = node.id // 新增字段orgId
        this.formParams.pointInfo = node.pointInfo // 新增字段pointInfo
      } else {
        this.formParams.detailAddress = ''
        this.formParams.contact = ''
        this.formParams.contactTel = ''
        this.formParams.provinceId = ''
        this.formParams.cityId = ''
        this.formParams.areaId = ''
        this.formParams.pointInfo = '' // 新增字段pointInfo
      }
      // this.getExternalServiceProvider(value)
      this.$emit('queryServiceSceneList', value)
    },
    validationFormParams() {
      this.$refs['formParams'].validate((valid) => {
        this.isValid = valid
      })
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
