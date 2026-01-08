<template>
  <div>
    <BackToLastPage ref="backToLastPage" :lastPageUrl="'/eventOrder/'" title="新建事项工单" />
    <div class="app-container main-page create-page">
      <div class="page-title">新建事项工单</div>
      <div class="form-container" v-cLoading="loading">
        <el-form label-width="120px" ref="repairRef" :model="formParams" :rules="formRules">
          <div class="order-content">
            <p class="content-title">事项信息</p>
            <el-form-item label="事项名称" prop="name">
              <el-input minlength="2" maxlength="30" v-model="formParams.name" placeholder="请输入事项名称" />
            </el-form-item>
            <el-form-item label="事项类型:" prop="typeId">
              <el-select v-model="formParams.typeId" placeholder="请选择事项类型">
                <el-option v-for="(item, index) in matterTypeList" :key="index" :label="item.name" :value="item.id" />
              </el-select>
            </el-form-item>

            <el-form-item label="计划时间:" prop="planTime">
              <el-date-picker
                type="daterange"
                v-model="formParams.planTime"
                range-separator="~"
                start-placeholder="开始日期"
                end-placeholder="结束日期"
                style="width: 480px"
                value-format="yyyy-MM-dd"
              />
            </el-form-item>
            <FormSelect
              prop="priorityLevel"
              title="工单优先级"
              v-model="formParams.priorityLevel"
              :options="orderPriorityList"
            />
            <el-form-item label="事项描述:" prop="description">
              <el-input
                type="textarea"
                :row="4"
                maxlength="200"
                v-model="formParams.description"
                placeholder="请输入200字以内的描述"
              />
            </el-form-item>
            <el-form-item label="事项图片:">
              <span>最多九张</span>
            </el-form-item>
            <el-form-item prop="imgList">
              <img-upload :file-list.sync="imgList" :limit="9" />
            </el-form-item>
            <!-- 是否客户事项 -->
            <el-form-item label="是否客户事项:" prop="ischoose">
              <el-radio v-model="formParams.ischoose" :label="true">是</el-radio>
              <el-radio v-model="formParams.ischoose" :label="false">否</el-radio>
            </el-form-item>
            <!-- 是否客户事项 -->

            <template v-if="formParams.ischoose">
              <!-- 服务网点 -->
              <el-form-item label="服务网点：" prop="serviceSite">
                <el-cascader
                  ref="serviceSite"
                  v-model="formParams.serviceSite"
                  :props="{ label: 'name', checkStrictly: true, value: 'id' }"
                  :options="clientStations"
                  :show-all-levels="false"
                  @change="handleChange"
                ></el-cascader>
              </el-form-item>
              <el-form-item label="联系人:" prop="contact">
                <el-input v-model="formParams.contact" maxlength="30" placeholder="请输入联系人" />
              </el-form-item>
              <el-form-item label="联系人电话:" prop="contactTel">
                <el-input maxlength="20" v-model="formParams.contactTel" placeholder="请输入联系人电话" />
              </el-form-item>

              <!-- 服务网点 -->
            </template>

            <!-- 事项地址 -->

            <el-form-item label="事项地址：" prop="area">
              <area-selection
                class="area-selection"
                v-model="addressValue"
                :province-id.sync="formParams.province"
                :city-id.sync="formParams.city"
                :area-id.sync="formParams.area"
              />
            </el-form-item>

            <el-form-item label="" prop="detailAddress">
              <el-input
                type="textarea"
                disabled
                placeholder="请选择联系地址"
                v-model="formParams.detailAddress"
                style="width:350px;max-width:350px;!important"
              />
              <el-button
                icon="el-icon-plus"
                style="margin-top: 7px; margin-left: 5px"
                type="text"
                :disabled="!formParams.area"
                @click="selectPosition"
              >
                选择位置
              </el-button>
            </el-form-item>
            <!-- 事项地址 -->
          </div>
          <div class="serve-station">
            <p class="content-title">负责站点</p>
            <el-form-item label="服务站点:" prop="providerId">
              <provider-select v-model="formParams.providerId" ref="providerSelect" @change="changeProvider" />
            </el-form-item>
            <el-form-item label="站点负责人:" prop="ownerUserName">
              <el-input v-model="formParams.ownerUserName" placeholder="站点负责人" disabled />
              <!-- <el-select v-model="formParams.ownerUserNo" placeholder="请选择负责人">
              <el-option v-for="(item, index) in providerUsers" :key="index" :label="item.name" :value="item.userNo" />
            </el-select> -->
            </el-form-item>
            <el-form-item>
              <el-button type="primary" @click="tapSubmit">提交</el-button>
              <el-button @click="$router.push('/eventOrder/')">取消</el-button>
            </el-form-item>
          </div>
        </el-form>
      </div>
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
  </div>
</template>

<script>
import ImgUpload from '@/components/imgUpload/mutiple'
import AreaSelection from '@/components/areaSelection/index'
import ServeSelection from '../components/serveSelection'
import ApiDevice from '@/apis/device'
import ApiProvider from '@/apis/provider'
import ApiCustomer from '@/apis/customer'
import ApiMatter from '@/apis/matter'
import CustomerSelect from '@/components/customerSelect/index'
import ProviderSelect from '@/components/providerSelect/index'
import UtilsTool from '@/utils/tool'
import HandleCustomerInfo from '../components/handleCustomerInfo'
import dayjs from 'dayjs'
import { FormSelect, FormInput } from '@/components/form'
import { orderPriorityList } from './formdes'
import BindMapAddress from '@/components/bindMapAddress/index'
import ApiWarning from '@/apis/warning'
import BackToLastPage from '@/components/backToLastPage/index'
const faultTypes = [
  { label: '摄像头损坏', prop: '1' },
  { label: '线路短路', prop: '2' },
  { label: '电压共计不足', prop: '3' }
]

function getRules() {
  return {
    name: [
      { required: true, message: '请输入事项名称' },
      { min: 2, max: 30, message: '事项名称长度必须在2到30个字符之间', trigger: 'blur' }
    ],
    typeId: [{ required: true, message: '请选择事项类型' }],
    priorityLevel: [{ required: true, message: '请选择工单优先级' }],
    planTime: [
      {
        type: 'array',
        required: true,
        validator: (rule, value, callback) => {
          if (!value || !value.length) {
            return callback(new Error('请选择计划时间'))
          } else if (value[1]) {
            let nowBegin = dayjs().startOf('day').toDate()
            if (nowBegin > value[1]) {
              return callback(new Error('结束时间不能选以前的时间'))
            }
          }
          return callback()
        }
      }
    ],
    serviceSite: [{ required: true, message: '请选择服务网点', trigger: ['change'] }],
    contact: [
      { required: true, message: '请输入联系人', trigger: ['change'] },
      { min: 2, max: 30, message: '联系人必须在2到30个字符之间', trigger: 'blur' }
    ],
    contactTel: [
      {
        required: true,
        validator: (rule, value, callback) => {
          const telReg = /^(\(\d{3,4}\)|\d{3,4}-|\s)?\d{7,14}$/
          const mobileReg = /^(13[0-9]|14[01456879]|15[0-35-9]|16[2567]|17[0-8]|18[0-9]|19[0-35-9])\d{8}$/

          if (telReg.test(value) || mobileReg.test(value)) {
            return callback()
          }
          return callback(new Error('请输入有效的座机号码或手机号码'))
        }
      }
    ],
    // province: [{ required: true, message: '事项地址	' }],
    // city: [{ required: true, message: '事项地址	' }],
    area: [{ required: true, message: '请完整选择事项地址', trigger: ['change'] }],
    providerId: [{ required: true, message: '请选择服务站点' }],
    ownerUserName: [{ required: true, message: '请选择负责人' }]
  }
}

export default {
  name: 'repairCreate',
  components: {
    ProviderSelect,
    CustomerSelect,
    ServeSelection,
    AreaSelection,
    ImgUpload,
    HandleCustomerInfo,
    FormSelect,
    BindMapAddress,
    FormInput,
    BackToLastPage
  },
  data() {
    return {
      orderPriorityList,
      disabledDate: UtilsTool.beforeCurrentDay,
      faultTypes,
      formRules: getRules.call(this),
      loading: false,
      deviceList: [],
      deviceFaultList: [],
      imgList: [],
      contactAddress: '',
      supervisorId: '',
      providerUsers: [],
      formParams: {
        name: '',
        typeId: '',
        startTime: null,
        endTime: null,
        description: '', //故障描述
        imgList: [], //故障图片
        providerId: '', //服务站点
        ownerUserNo: '', //负责人
        priorityLevel: 'NORMAL',
        ischoose: false,
        serviceSite: '', // 网点id
        contact: '', // 联系人
        contactTel: '', // 联系电话
        planTime: [new Date(), new Date()]
      },
      matterTypeList: [],
      dialogList: {},
      showBindAddress: false,
      addressValue: '',
      clientStations: []
    }
  },
  computed: {
    currentUserNo() {
      return this.$store.getters.userNo
    },
    areaInfo() {
      if (this.addressValue && this.addressValue.length === 3) {
        return this.addressValue[1]
      }
      return null
    }
    // // 是否展示客户选项
    // isShowCustomer() {
    //   return ormParams.ischoose
    // },
  },
  async created() {
    this.getCustomerTree()
    this.formParams.providerId = this.$store.getters.orgNumId
  },
  mounted() {
    this.queryDeviceFaultList()
    this.getMatterTypeList()
    this.$nextTick(() => {
      const timer = setTimeout(() => {
        this.changeProvider(this.formParams.providerId)
        clearTimeout(timer)
      }, 1000)
    })
  },
  watch: {
    // 'formParams.province'() {
    //   this.formParams.detailAddress = ''
    // },
    // 'formParams.city'() {
    //   this.formParams.detailAddress = ''
    // },
    // 'formParams.area'() {
    //   this.formParams.detailAddress = ''
    // },
    'formParams.ischoose'(newval) {
      this.$set(this.formParams, 'area', '')
      this.$set(this.formParams, 'city', '')
      this.$set(this.formParams, 'province', '')
      this.$set(this.formParams, 'detailAddress', '')
      this.$set(this.formParams, 'customerId', '')
      this.$set(this.formParams, 'serviceSite', '')
      if (!newval) {
        this.formParams.contact = ''
        this.formParams.contactTel = ''
        this.formParams.customerId = ''
        // this.changeProvider(this.$store.getters.orgNumId)
        let foundNode
        for (const node of this.$refs.providerSelect.trees) {
          // console.log('node', node)
          foundNode = this.findNodeInTree(node, this.formParams.providerId)
          if (foundNode) break
        }
        if (foundNode) {
          // console.log({ foundNode })
          this.$set(this.formParams, 'province', foundNode.province)
          this.$set(this.formParams, 'city', foundNode.city)
          this.$set(this.formParams, 'area', foundNode.area)
          this.$set(this.formParams, 'detailAddress', foundNode.address.replaceAll('$', ''))
          this.$set(this.formParams, 'ownerUserName', foundNode.adminName)
          this.$set(this.formParams, 'ownerUserTel', foundNode.adminContactTel)
        }
      }
      this.$nextTick(() => {
        this.$refs['repairRef'].clearValidate()
      })
    }
  },
  methods: {
    getMatterTypeList() {
      ApiMatter.matterTypeList({}).then((res) => {
        this.matterTypeList = res.result
      })
    },
    tapSubmit() {
      this.$refs['repairRef'].validate((valid) => {
        if (valid) {
          // 验证通过 三个地址信息
          const queryParams = JSON.parse(JSON.stringify(this.formParams))
          queryParams.startTime = this.formParams.planTime[0]
          // queryParams.imgList = this.imgList.map((x) => {
          //   console.log(imgList)
          //   return x.url
          // })
          this.imgList.forEach((x) => {
            x.fileName = x.name
            x.size = ''
            x.contentType = ''
            delete x.name
            delete x.status
            delete x.uid
          })
          queryParams.imgList = this.imgList
          queryParams.endTime = this.formParams.planTime[1]
          delete queryParams.planTime
          delete queryParams.serviceSite
          delete queryParams.ischoose
          console.log(queryParams)
          const params = {
            name: queryParams.name || '',
            typeId: queryParams.typeId || '',
            startTime: queryParams.startTime || '',
            endTime: queryParams.endTime || '',
            priorityLevel: queryParams.priorityLevel || '',
            description: queryParams.description || '',
            imgList: queryParams.imgList || [],
            provinceId: queryParams.province || '',
            cityId: queryParams.city || '',
            areaId: queryParams.area || '',
            address: queryParams.detailAddress || '',
            providerId: queryParams.providerId || '',
            ownerUserNo: queryParams.ownerUserNo || '',
            pointInfo: queryParams.pointInfo || {}
          }
          if (queryParams.customerId) {
            params.customerId = queryParams.customerId
            params.contact = queryParams.contact
            params.contactTel = queryParams.contactTel
          }
          ApiMatter.matterOrderCreate(params)
            .then(() => {
              this.$message.success('事项单创建成功')
              this.loading = false

              this.$router.push('/eventOrder/')
            })
            .catch((err) => {
              this.loading = false
              err.errMsg && this.$message.error(err.errMsg)
            })
        }
      })
    },
    async changeProvider(id, currentInfo, code) {
      let foundNode
      for (const node of this.$refs.providerSelect.trees) {
        // console.log('node', node)
        foundNode = this.findNodeInTree(node, id)
        if (foundNode) break
      }
      if (foundNode) {
        // console.log('foundNode', foundNode)
        this.$set(this.formParams, 'providerId', foundNode.id)
        this.$set(this.formParams, 'ownerUserName', foundNode.adminName)
        this.$set(this.formParams, 'ownerUserTel', foundNode.adminContactTel)
        // 是否客户事项: 否
        if (!this.formParams.ischoose) {
          this.$set(this.formParams, 'province', foundNode.province)
          this.$set(this.formParams, 'city', foundNode.city)
          this.$set(this.formParams, 'area', foundNode.area)
          this.$set(this.formParams, 'detailAddress', foundNode.address.replaceAll('$', ''))
        }

        // console.log(this.formParams)
      }
    },
    // //2.2根据id筛选树中的节点数据
    findNodeInTree(tree, targetId) {
      if (tree.id === targetId) return tree
      if (Array.isArray(tree.children) && tree.children.length > 0) {
        for (const child of tree.children) {
          const foundNode = this.findNodeInTree(child, targetId)
          if (foundNode !== undefined) return foundNode
        }
      }
      return undefined
    },
    queryDeviceFaultList() {
      this.loading = true
      ApiDevice.deviceFaultList({ type: 2 })
        .then((res) => {
          this.loading = false
          this.$log(res)
          this.deviceList = res.result || []
        })
        .catch((err) => {
          this.loading = false
          err.errMsg && this.$message.error(err.errMsg)
        })
    },
    changeDevice() {
      this.formParams.faultTypeId = ''
      this.deviceFaultList = []
      if (this.formParams.deviceNameId) {
        ApiDevice.deviceFaultList({ type: 3, pid: this.formParams.deviceNameId })
          .then((res) => {
            this.deviceFaultList = res.result
          })
          .catch((err) => {
            err.errMsg && this.$message.error(err.errMsg)
          })
      }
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
      this.formParams.detailAddress = fullAddress // + lanLng
      this.formParams.pointInfo = { fullAddress, location }
      this.$refs['repairRef'].clearValidate()
    },
    //网点切换事件
    async changeCustomer(e, target) {
      this.params.sCustomerId = e
      const data = await ApiWarning.getProviders({ orgId: target.id })
      this.params.zCustomerId = target.id || ''
      this.params.properties = data || []
      this.params = { ...this.params, ...target, providerId: this.params.providerId }
    },
    // 服务网点Tree
    async getCustomerTree(customerId = '') {
      const res = await ApiCustomer.customerTree({ customerId })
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
    },
    handleChange() {
      const nodeList = this.$refs.serviceSite.getCheckedNodes()
      if (nodeList.length > 0) {
        console.log(nodeList[0].data)
        this.$set(this.formParams, 'detailAddress', nodeList[0].data.address.replaceAll('$', '') || '')
        this.$set(this.formParams, 'contact', nodeList[0].data.contact || '')
        this.$set(this.formParams, 'contactTel', nodeList[0].data.contactTel || '')
        this.$set(this.formParams, 'province', nodeList[0].data.province || '')
        this.$set(this.formParams, 'city', nodeList[0].data.city || '')
        this.$set(this.formParams, 'area', nodeList[0].data.area || '')
        this.$set(this.formParams, 'customerId', nodeList[0].data.id || '')
        this.$set(this.formParams, 'providerId', nodeList[0].data.providerId || '')
        this.$set(this.formParams, 'ownerUserName', nodeList[0].data.ownerUserName || '')
        this.changeProvider(this.formParams.providerId)
      }
    }
  }
}
</script>
<style lang="scss">
@import '../style/orderCreate';
</style>
<style scoped lang="scss">
.create-page {
  padding: 0 20px 20px;
  height: calc(100vh - 56px);
  overflow-y: auto;
  // background-color: transparent;

  .repairContainer {
    background-color: transparent;
    margin: 18px;
    background: #ffffff;
    //  box-shadow: 0px 2px 10px 0px rgba(12, 31, 80, 0.08);
    border-radius: 4px;
    padding-right: 20px;
    padding-bottom: 10px;
  }
}
</style>
