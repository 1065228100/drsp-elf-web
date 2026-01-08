<template>
  <div class="app-container main-page create-page">
    <div class="page-title">新建工程单</div>
    <div class="form-container" v-cLoading="pageLoading">
      <el-form label-width="120px" :model="formParams" :rules="formRules" ref="projectCreateRef">
        <div class="order-base">
          <p class="content-title">工单基本信息</p>
          <el-form-item label="项目名称:" prop="name">
            <el-input placeholder="请输入项目名称" v-model="formParams.name" />
          </el-form-item>
          <el-form-item label="项目类型:" prop="type">
            <el-select v-model="formParams.type">
              <el-option v-for="(item, index) in projectTypeList" :key="index" :label="item.value" :value="item.id" />
            </el-select>
          </el-form-item>
          <el-form-item label="内部报价:" prop="innerPrice">
            <el-input placeholder="请输入内部报价" type="number" v-model="formParams.innerPrice">
              <i slot="prefix" class="">￥</i>
              <i slot="suffix">单位: 元</i>
            </el-input>
          </el-form-item>
          <el-form-item label="工程概括" prop="desc">
            <el-input type="textarea" v-model="formParams.desc" :row="5" placeholder="请输入500字以内的工程概况" />
          </el-form-item>
          <el-form-item label="上传材料:" class="auto-item" prop="attachFile">
            <process-upload :process-list="processList" @onSubmitAttach="onSubmitAttach" />
          </el-form-item>
        </div>
        <div class="bank-content">
          <p class="content-title">客户信息</p>
          <el-form-item label="客户名称:" prop="customerId">
            <customer-select v-model="formParams.customerId" is-current @change="changeCustomer" />
          </el-form-item>
          <el-form-item label="联系人:" prop="customerContactName">
            <el-select
              v-model="formParams.customerContactName"
              filterable
              allow-create
              default-first-option
              placeholder="请输入联系人"
              @change="changeContact"
            >
              <el-option v-for="item in candidateCustomers" :key="item.id" :label="item.name" :value="item.name">
              </el-option>
            </el-select>
          </el-form-item>
          <el-form-item label="联系电话:" prop="customerContactTel">
            <el-input v-model="formParams.customerContactTel" placeholder="请输入联系人电话" />
          </el-form-item>
          <el-form-item label="维修地址:" class="auto-item" prop="contactAddress">
            <area-selection
              :provinceId.sync="formParams.provinceId"
              :cityId.sync="formParams.cityId"
              :areaId.sync="formParams.areaId"
              v-model="contactAddress"
            />
          </el-form-item>
          <el-form-item prop="detailAddress">
            <el-input v-model="formParams.detailAddress" placeholder="请输入详细地址" />
          </el-form-item>
        </div>
        <div class="serve-station">
          <p class="content-title">负责站点</p>
          <el-form-item label="服务站点:" prop="stationOrgId">
            <provider-select v-model="formParams.stationOrgId" @change="changeProvider" />
          </el-form-item>
          <el-form-item label="负责人:" prop="chargeUserNo">
            <el-select v-model="formParams.chargeUserNo" placeholder="请选择负责人">
              <el-option v-for="(item, index) in providerUsers" :key="index" :label="item.name" :value="item.userNo" />
            </el-select>
          </el-form-item>
          <el-form-item>
            <el-button type="primary" @click="tapSubmit">确定新建</el-button>
          </el-form-item>
        </div>
      </el-form>
    </div>
  </div>
</template>

<script>
import ElfTable from '@/components/elfTable/index'
import AreaSelection from '@/components/areaSelection/index'
import ServeSelection from './components/serveSelection'
import ClientSelection from './components/clientSelection'
import CustomerSelect from '@/components/customerSelect/index'
import ProviderSelect from '@/components/providerSelect/index'
import ApiProvider from '@/apis/provider'
import ApiFoundation from '@/apis/foundation'
import Utils from '@/utils'
import ApiProcess from '@/apis/process'
import ApiProject from '@/apis/project'
import ApiCustomer from '@/apis/customer'
import { DictTypeList, ProcessProjectNodes } from '@/config/enums'
import FileUpload from '@/components/fileUpload/indx'
import ProcessUpload from '@/components/processUpload/index'
import { positiveNumberValidator } from '@/utils/validators'

const formRules = function () {
  return {
    name: [{ required: true, message: '请输入项目名称' }],
    type: [{ required: true, message: '请选择项目类型' }],
    innerPrice: [{ required: true, validator: positiveNumberValidator }],
    desc: [{ required: false }],
    customerId: [{ required: true, message: '请选择客户' }],
    customerContactName: [{ required: true, message: '请输入客户联系人' }],
    customerContactTel: [{ required: true, message: '请输入客户联系电话' }],
    contactAddress: [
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
    detailAddress: [{ required: true, message: '请输入详细地址' }],
    stationOrgId: [{ required: true, message: '请选择服务站点' }],
    chargeUserNo: [{ required: true, message: '请选择服务站负责人' }],
    attachFile: [
      {
        required: true,
        validator: (rules, value, callback) => {
          if (this.finishAttachList) {
            return callback()
          }
          return callback(new Error('尚有材料未上传'))
        }
      }
    ]
  }
}

export default {
  name: 'projectCreate',
  components: {
    ProcessUpload,
    FileUpload,
    ProviderSelect,
    CustomerSelect,
    ClientSelection,
    ServeSelection,
    AreaSelection,
    ElfTable
  },
  data() {
    return {
      formRules: formRules.call(this),
      pageLoading: false,
      contactAddress: '',
      processList: [],
      providerUsers: [],
      projectTypeList: [],
      attachList: [],
      finishAttachList: false,

      candidateCustomers: [],

      formParams: {
        name: '',
        type: '',
        innerPrice: '',
        desc: '', //工程概况
        customerId: '',
        customerContactName: '',
        customerContactTel: '',
        provinceId: '',
        cityId: '',
        areaId: '',
        detailAddress: '',
        stationOrgId: '',
        chargeUserNo: ''
      }
    }
  },
  computed: {
    currentUserNo() {
      return this.$store.getters.userNo
    }
  },
  mounted() {
    this.queryProjectTypes()
    this.queryProcessList()
  },
  methods: {
    changeCustomer(item, node) {
      this.formParams.provinceId = node.province
      this.formParams.cityId = node.city
      this.formParams.areaId = node.area
      this.formParams.detailAddress = Utils.getDetailAddress(node.address)

      this.formParams.customerContactName = ''
      this.formParams.customerContactTel = ''

      this.candidateCustomers = []
      if (this.formParams.customerId) {
        //另外需要请求下客户详情
        ApiCustomer.customerDetail({ id: this.formParams.customerId }).then((res) => {
          if (res && res.providerId) {
            this.formParams.stationOrgId = res.providerId
            //代码修改了 providerId 需要调用change
            this.changeProvider(res.providerId)
          }
        })
      }
    },
    changeContact() {
      let customer = this.candidateCustomers.find((item) => item.name === this.formParams.customerContactName)
      if (customer) {
        this.formParams.customerContactTel = customer.phone
      }
    },

    changeProvider(id) {
      this.providerUsers = []
      this.formParams.chargeUserNo = ''
      if (id) {
        ApiProvider.employeeList({ id })
          .then((res) => {
            this.providerUsers = res.result || []
            let selfItem = this.providerUsers.find((item) => item.userNo === this.currentUserNo)
            // this.$log(this.currentUserNo, 33333, this.providerUsers, selfItem)
            if (selfItem && selfItem.userNo) {
              this.formParams.chargeUserNo = selfItem.userNo
            }
          })
          .catch((err) => {
            err.errMsg && this.$message.error(err.errMsg)
          })
      }
    },
    //获取材料列表
    queryProcessList() {
      this.pageLoading = true
      ApiProcess.listGroup({ group: ProcessProjectNodes.PROJECT_INIT.key })
        .then((res) => {
          this.pageLoading = false
          this.processList = res[ProcessProjectNodes.PROJECT_INIT.paramsKey] || []
        })
        .catch((err) => {
          this.pageLoading = false
          err.errMsg && this.$message.error(err.errMsg)
        })
    },
    onSubmitAttach(attach) {
      if (attach && attach.attachList) {
        this.attachList = attach.attachList
      }
      this.finishAttachList = !!attach.finish
    },
    queryProjectTypes() {
      ApiFoundation.dictListType({ type: DictTypeList.OutsourcerScopeType })
        .then((res) => {
          this.projectTypeList = res.result
          this.$log(res)
        })
        .catch((err) => {
          err.errMsg && this.$message.error(err.errMsg)
        })
    },
    tapSubmit() {
      this.$refs['projectCreateRef'].validate((valid) => {
        if (valid) {
          this.pageLoading = true
          ApiProject.orderCreate(this.getQueryParams())
            .then(() => {
              this.pageLoading = false
              this.$message.success('新建工程单成功')
              this.$router.back()
            })
            .catch((err) => {
              this.pageLoading = false
              err.errMsg && this.$message.error(err.errMsg)
            })
        }
      })
    },
    getQueryParams() {
      let params = { ...this.formParams }
      if (this.contactAddress && this.contactAddress.length) {
        params.provinceInfo = this.contactAddress[0]
        params.cityInfo = this.contactAddress[1]
        params.areaInfo = this.contactAddress[2]
      }
      params.innerPrice = Utils.yuan2li(params.innerPrice)
      params.attachList = this.attachList
      return params
    }
  }
}
</script>

<style lang="scss">
@import 'style/orderCreate';
</style>
