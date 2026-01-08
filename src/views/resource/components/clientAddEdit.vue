<template>
  <div class="client-add-edit-component">
    <div class="form-container" v-cLoading="loading">
      <el-form label-width="120px" size="small" ref="clientForm" :model="dialogList" :rules="formRules">
        <el-form-item v-if="!dialogInfo.isRoot" label="上级网点：" prop="parentId">
          <el-cascader
            style="width: 240px"
            ref="providerSelectRef"
            :options="customerTree"
            filterable
            :disabled="disableParentId"
            :props="{ checkStrictly: true, label: 'name', value: 'id', disabled: 'disable' }"
            v-model="dialogList.parentId"
            @change="changeItem"
            clearable
          />
        </el-form-item>
        <el-form-item label="网点名称：" prop="name">
          <el-input placeholder="请输入" v-model="dialogList.name" :disabled="isConnect" />
        </el-form-item>
        <el-form-item label="组织代码：">
          <el-input placeholder="请输入" v-if="isConnect" disabled :value="dialogList.code" />
          <el-input placeholder="请输入" v-else v-model="dialogList.code" />
        </el-form-item>
        <el-form-item label="网点类型：" prop="type">
          <el-select v-model="dialogList.type" style="width: 240px; min-width: unset">
            <el-option v-for="item in typeList" :key="item.id" :label="item.name" :value="item.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="联系人：" prop="contact">
          <el-input placeholder="请输入" v-model="dialogList.contact" />
        </el-form-item>
        <el-form-item label="手机号：" prop="contactTel">
          <el-input placeholder="请输入" v-model="dialogList.contactTel" />
        </el-form-item>
        <el-form-item label="所在地区：" prop="contactAddress">
          <area-selection
            class="area-selection"
            v-model="addressValue"
            :province-id.sync="dialogList.province"
            :city-id.sync="dialogList.city"
            :area-id.sync="dialogList.area"
          />
        </el-form-item>
        <el-form-item label="联系地址：" prop="detailAddress">
          <el-input
            type="textarea"
            disabled
            placeholder="请选择联系地址"
            v-model="dialogList.detailAddress"
            style="width:500px;max-width:500px;!important"
          />
          <el-button
            icon="el-icon-plus"
            style="margin-top: 7px; margin-left: 5px"
            type="text"
            :disabled="!dialogList.area"
            @click="selectPosition"
          >
            选择位置
          </el-button>
        </el-form-item>
        <!--        <el-form-item v-if="!dialogInfo.isEdit" label="合同截止:" prop="expireTime">-->
        <!--          <el-date-picker v-model="dialogList.expireTime" type="date" placeholder="选择日期" />-->
        <!--        </el-form-item>-->
        <el-form-item v-if="!dialogInfo.isEdit" label="所属服务站点：" prop="providerId">
          <provider-select ref="providerSelect" v-model="dialogList.providerId" @change="changeProvider" />
        </el-form-item>
        <el-form-item v-if="!dialogInfo.isEdit" label="站点负责人：">
          <el-input v-model="dialogList.ownerUserName" placeholder="站点负责人" disabled />
          <!-- <el-select v-model="dialogList.supervisorId">
            <el-option v-for="(item, index) in rechargeList" :key="index" :label="item.name" :value="item.userNo" />
          </el-select> -->
        </el-form-item>
        <el-form-item>
          <el-button @click="tapSubmit" type="primary">确定</el-button>
          <el-button @click="tapCancel" type="default">取消</el-button>
        </el-form-item>
      </el-form>
    </div>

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
  </div>
</template>

<script>
import AreaSelection from '@/components/areaSelection/index'
import ApiCustomer from '@/apis/customer'
import Utils from '@/utils'
import ProviderSelect from '@/components/providerSelect'
import { phoneValidator } from '@/utils/validators'
import BindMapAddress from '@/components/bindMapAddress/index'

const initDialog = {
  parentId: '', //上级网点
  name: '',
  contact: '',
  contactTel: '',
  province: '',
  code: '',
  city: '',
  area: '',
  detailAddress: '', //详细地址
  expireTime: '', //合同截止时间
  providerId: '', //所属网点
  supervisorId: '',
  diagnosisMacAddr: '',
  type: '',
  syncStatus: 0 //是否是同步过来的网点 其实没用，放这里只是为了不报错
  // parentId:
}
const formRules = function () {
  return {
    name: [
      {
        required: true,
        validator: (rules, value, callback) => {
          if (this.isConnect || value) {
            return callback()
          }
          return callback(new Error('网点名称不能为空'))
        }
      }
    ],
    contactAddress: [
      {
        required: true,
        validator: (rules, value, callback) => {
          if (this.dialogList.province && this.dialogList.city && this.dialogList.area) {
            return callback()
          }
          return callback(new Error('请完整选择省市区'))
        },
        trigger: 'change'
      }
    ],
    contact: [{ required: true, message: '请输入联系人' }],
    contactTel: [{ required: true, validator: phoneValidator }],
    detailAddress: [{ required: true, message: '请在地图上选择位置' }],
    providerId: [{ required: true, message: '请选择所属服务站点' }],
    supervisorId: [{ required: true, message: '请选择站点负责人' }],
    type: [{ required: true, message: '请选择网点类型' }],
    expireTime: [{ required: false }],
    diagnosisMacAddr: [{ required: false }]
  }
}

export default {
  name: 'clientAddEdit',
  components: { ProviderSelect, AreaSelection, BindMapAddress },
  data() {
    return {
      showBindAddress: false,
      parentClientId: '',
      customerTree: [],
      formRules: formRules.call(this),
      dialogList: { ...initDialog },
      loading: false,
      parentName: '',
      rechargeList: [],
      addressValue: '',
      rechargeLoading: false,
      //从库里面选择
      showConnect: false,
      typeList: [
        { id: 0, name: '总行' },
        { id: 1, name: '分行' },
        { id: 2, name: '支行' },
        { id: 3, name: '营业网点' },
        { id: 4, name: '离行自助' }
      ],
      parentSyncStatus: 0 //默认无 新增的时候可以存一下
    }
  },
  props: {
    isConnect: Boolean,
    dialogInfo: {
      type: Object,
      required: true
    },
    disableParentId: Boolean
  },
  computed: {
    parentId() {
      let parentId = this.$route.query.nodeId
      if (this.dialogInfo.clientInfo && this.dialogInfo.clientInfo.parentId) {
        parentId = this.dialogInfo.clientInfo.parentId
      }
      return parentId
    },
    areaInfo() {
      if (this.addressValue && this.addressValue.length === 3) {
        return this.addressValue[1]
      }
      return null
    }
  },
  watch: {
    'dialogList.province'() {
      this.dialogList.detailAddress = ''
    },
    'dialogList.city'() {
      this.dialogList.detailAddress = ''
    },
    'dialogList.area'() {
      this.dialogList.detailAddress = ''
    }
  },
  mounted() {},
  methods: {
    selectPosition() {
      this.showBindAddress = true
      this.$nextTick(() => {
        this.$refs.bindMapAddressRef.markerInfo = this.dialogList.pointInfo
      })
    },
    initDialogData() {
      this.dialogList = { ...initDialog }
      this.queryClientList()
      setTimeout(() => {
        this.$refs.clientForm.clearValidate()
      }, 1)
    },
    initEditData() {
      this.dialogList = { ...this.dialogList, ...this.dialogInfo.clientInfo }
      this.dialogList.pointInfo = this.dialogList.pointInfo && JSON.parse(this.dialogList.pointInfo)
      setTimeout(() => {
        let lanLng = ''
        if (this.dialogList.pointInfo)
          lanLng = '(' + this.dialogList.pointInfo.location.lng + ',' + this.dialogList.pointInfo.location.lat + ')'
        this.dialogList.detailAddress = Utils.getDetailAddress(this.dialogList.address) + lanLng
      }, 0)

      this.dialogList.expireTime = Utils.getDateWithTime(this.dialogList.expireTime)
      this.dialogList.supervisorId =
        this.dialogInfo.clientInfo.supervisorUser && this.dialogInfo.clientInfo.supervisorUser.userNo
      !this.dialogInfo.isRoot && this.queryParentDetail()
      if (this.dialogList.providerId) {
        this.queryRechargeList(this.dialogList.providerId)
      }
      this.queryClientList()
      setTimeout(() => {
        this.$refs.clientForm.clearValidate()
      }, 1)
    },
    changeItem(item) {
      const refS = this.$refs['providerSelectRef']
      if (item && refS && refS.toggleDropDownVisible) {
        refS.toggleDropDownVisible()
      }
    },
    queryClientList() {
      ApiCustomer.customerTree({ source: this.dialogInfo.source, customerId: this.dialogList.id })
        .then((res) => {
          this.customerTree = res.result || []
        })
        .catch((err) => {
          err.errMsg && this.$message.error(err.errMsg)
        })
    },

    changeProvider(id) {
      let node = this.$refs.providerSelect.$refs.cascader.getCheckedNodes()
      if (node && node.length > 0 && id) {
        this.dialogList.ownerUserName = node[0].data.adminName
        this.dialogList.ownerUserTel = node[0].data.adminContactTel
      } else {
        this.dialogList.ownerUserName = ''
        this.dialogList.ownerUserTel = ''
      }
    },
    queryRechargeList(clientId) {
      this.rechargeLoading = true
      ApiCustomer.queryEmployeesByClientId({ id: clientId })
        .then((res) => {
          this.rechargeLoading = false
          this.rechargeList = res.result
        })
        .catch((err) => {
          this.rechargeLoading = false
          err.errMsg && this.$message.error(err.errMsg)
        })
    },
    queryParentDetail() {
      this.loading = true
      ApiCustomer.customerDetail({ id: this.parentId })
        .then((res) => {
          this.loading = false
          this.parentName = res.name
          this.parentSyncStatus = res.syncStatus
        })
        .catch((err) => {
          this.loading = false
          err.errMsg && this.$message.error(err.errMsg)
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
      if (location) lanLng = '(' + location.lng + ',' + location.lat + ')'
      this.dialogList.detailAddress = fullAddress // + lanLng
      this.dialogList.pointInfo = { fullAddress, location }
      this.$refs['clientForm'].clearValidate()
    },
    tapCancel() {
      //点击取消了额
      this.$emit('cancel')
    },
    tapSubmit() {
      this.$refs['clientForm'].validate((valid) => {
        if (valid) {
          //点击确认
          let queryPromise
          const queryParams = {
            ...this.dialogList,
            // provinceInfo: this.addressValue[0],
            // cityInfo: this.addressValue[1],
            // areaInfo: this.addressValue[2],
            provinceId: this.addressValue[0].areaId,
            cityId: this.addressValue[1].areaId,
            areaId: this.addressValue[2].areaId,

            parentId: Array.isArray(this.dialogList.parentId)
              ? this.dialogList.parentId.length
                ? this.dialogList.parentId[this.dialogList.parentId.length - 1]
                : 0
              : this.dialogList.parentId
          }
          queryParams.pointInfo = this.dialogList.pointInfo && JSON.stringify(this.dialogList.pointInfo)
          queryParams.detailAddress = JSON.parse(JSON.stringify(this.dialogList.pointInfo.fullAddress))

          //新增根级别网点
          if (this.dialogInfo.isRoot) {
            queryParams.parentId = 0
          }
          if (this.dialogInfo.isEdit) {
            queryPromise = ApiCustomer.clientUpdate
          } else {
            queryPromise = ApiCustomer.clientAdd
          }
          this.loading = true
          queryPromise(queryParams)
            .then(() => {
              this.loading = false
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

<style lang="scss" scoped>
.el-date-editor.el-input,
.el-input,
.el-select {
  width: 240px;
  max-width: 240px;
}

.provider-select-component {
  width: 340px;
}

.area-selection {
  width: 500px;
}
</style>
