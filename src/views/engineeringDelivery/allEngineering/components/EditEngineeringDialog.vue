<template>
  <el-dialog
    v-loading="loading"
    title="工程信息"
    :visible.sync="dialogVisible"
    width="800px"
    :before-close="handleClose"
    custom-class="contentSettingDialog"
    :close-on-click-modal="false"
  >
    <div class="create-page module-content monitor-process-create-component" style="padding: 0">
      <el-form
        class="form-container"
        size="normal"
        label-width="150px"
        ref="repairRef"
        :model="formParams"
        :rules="formRules"
      >
        <div class="create-order-content order-content">
          <p class="content-title">工程信息</p>
          <el-form-item label="工程名称：" prop="name">
            <el-input v-model="formParams.name" clearable minlength="2" maxlength="30" placeholder="请输入工程名称" />
          </el-form-item>
          <el-form-item label="工程类型：" prop="projectTypeId">
            <el-select
              clearable
              v-model="formParams.projectTypeId"
              placeholder="请选择工程类型"
              @change="getStageTypeList(formParams.projectTypeId)"
            >
              <el-option
                v-for="item in projectTypeList"
                :key="item.typeId"
                :label="item.typeName"
                :value="item.typeId"
              />
            </el-select>
          </el-form-item>
          <el-form-item label="当前阶段：" prop="projectStageId">
            <el-select v-model="formParams.projectStageId" clearable placeholder="请选择当前工程阶段">
              <el-option
                v-for="item in stageTypeList"
                :key="item.stageId"
                :label="item.stageName"
                :value="item.stageId"
              />
            </el-select>
          </el-form-item>
          <el-form-item label="工程计划时间：" prop="planTime">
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
          <!-- <FormSelect
            prop="priorityLevel"
            title="工单优先级"
            v-model="formParams.priorityLevel"
            :options="orderPriorityList"
          /> -->
          <el-form-item label="服务合同\协议等附件：">
            <file-upload
              @uploadHandle="uploadHandle"
              :file-list.sync="formParams.attachmentFiles"
              :limit="6"
              type="default"
              icon="el-icon-upload2"
            />
          </el-form-item>
          <el-form-item label="备注：" prop="memo">
            <el-input clearable v-model="formParams.memo" placeholder="请输入备注" maxlength="120" />
          </el-form-item>
        </div>
        <div class="bank-content">
          <p class="content-title">网点信息</p>
          <el-form-item label="客户商：" prop="customerTenantId">
            <el-select
              clearable
              v-model="formParams.customerTenantId"
              placeholder="请选择客户商"
              @change="getCustomerTree(formParams.customerTenantId)"
            >
              <el-option
                v-for="(item, index) in providerList"
                :key="index"
                :label="item.name"
                :value="item.customerTenantId"
              />
            </el-select>
          </el-form-item>
          <el-form-item label="合同方：" prop="contractCustomerId">
            <el-cascader
              clearable
              :show-all-levels="false"
              ref="selectContractCustomer"
              v-model="formParams.contractCustomer"
              :props="{ label: 'name', checkStrictly: true, value: 'id' }"
              :options="clientStations"
              @change="selectContractCustomer"
            ></el-cascader>
          </el-form-item>
          <!-- <handle-customer-info @changeProvider="changeProvider" ref="customerInfo" /> -->
          <el-form-item label="网点名称：" prop="serviceSite">
            <el-cascader
              :key="formParams.contractCustomerId"
              :show-all-levels="false"
              ref="serviceSite"
              v-model="formParams.serviceSite"
              :props="{ label: 'name', checkStrictly: true, value: 'id' }"
              :options="serviceSiteList"
              @change="handleChange"
            ></el-cascader>
          </el-form-item>
          <el-form-item label="联系人：" prop="contact">
            <el-input maxlength="30" v-model="formParams.contact" placeholder="请输入联系人" />
          </el-form-item>
          <el-form-item label="联系人电话：" prop="contactTel">
            <el-input v-model="formParams.contactTel" maxlength="20" placeholder="请输入联系人电话" />
          </el-form-item>
          <el-form-item label="网点地址：" prop="areaId">
            <area-selection
              disabled
              class="area-selection"
              v-model="addressValue"
              :province-id.sync="formParams.provinceId"
              :city-id.sync="formParams.cityId"
              :area-id.sync="formParams.areaId"
            />
          </el-form-item>

          <el-form-item label="" prop="contactAddress">
            <el-input
              disabled
              type="textarea"
              placeholder="详细地址"
              v-model="formParams.contactAddress"
              style="width: 350px; max-width: 350px !important"
            />
            <!-- <el-button
              icon="el-icon-plus"
              style="margin-top: 7px; margin-left: 5px"
              type="text"
              :disabled="!formParams.area"
              @click="selectPosition"
            >
              选择位置
            </el-button> -->
          </el-form-item>
        </div>
        <div class="serve-station">
          <p class="content-title">站点信息</p>
          <el-form-item label="服务站点：" prop="providerId">
            <provider-select
              ref="providerSelect"
              style="width: 100%"
              v-model="formParams.providerId"
              @change="changeProvider"
            />
          </el-form-item>
          <el-form-item label="站点负责人：" prop="ownerUserName">
            <el-input disabled maxlength="30" clearable v-model="formParams.ownerUserName" placeholder="站点负责人" />
          </el-form-item>
          <el-form-item label="工程负责人：" prop="projectOwnerUserIds">
            <el-select multiple v-model="formParams.projectOwnerUserIds" clearable placeholder="请选择工程负责人">
              <el-option
                v-for="(item, index) in projectOwnerUserList"
                :key="index"
                :label="item.name"
                :value="item.userNo"
              />
            </el-select>
          </el-form-item>
          <!-- <el-form-item>
            <el-button type="primary" @click="tapSubmit">提交</el-button>
            <el-button @click="$router.replace({ path: '/repairOrder' })">返回</el-button>
          </el-form-item> -->
        </div>
      </el-form>
      <div slot="footer" class="dialog-footer el-dialog__footer">
        <el-button @click="handleClose">取 消</el-button>
        <el-button type="primary" :loading="isUpload" @click="tapSubmit">确 定</el-button>
      </div>
    </div>
  </el-dialog>
</template>

<script>
// import ImgUpload from '@/components/imgUpload/mutiple'
import AreaSelection from '@/components/areaSelection/index'
// import ServeSelection from '@/views/order/components/serveSelection'
import ApiDevice from '@/apis/device'
// import ApiRepair from '@/apis/repair'
import ApiProvider from '@/apis/provider'
import ApiCustomer from '@/apis/customer'
import { phoneValidator } from '@/utils/validators'
import CustomerSelect from '@/components/customerSelect/index'
import ProviderSelect from '@/components/providerSelect/index'
// import Utils from '@/utils'
// import UtilsTool from '@/utils/tool'
import HandleCustomerInfo from '@/views/order/components/handleCustomerInfo'
// import ApiOrder from '@/apis/order'
import { FormSelect } from '@/components/form'
// import { orderPriorityList } from './formdes'
import dayjs from 'dayjs'
import FileUpload from '@/views/inspectionOrder/inspectionProjects/component/fileUpload.vue'
import ApiBaseConfig from '@/apis/engineeringDelivery/engineeringBaseConfig'
import ApiEngineeringDelivery from '@/apis/engineeringDelivery'
import ApiInspection from '@/apis/inspection'
import ApiEngineering from '@/apis/engineering'

function getRules() {
  return {
    // maintenanceId: ''
    name: [
      { required: true, message: '请输入工程名称' },
      { min: 2, max: 30, message: '工程名称必须在2到30个字符之间', trigger: 'blur' }
    ],
    projectTypeId: [{ required: true, message: '请选择工工程类型' }],
    projectStageId: [{ required: true, message: '请选择当前工程阶段' }],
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
    customerTenantId: [{ required: true, message: '请选择客户商' }],
    contractCustomerId: [{ required: true, message: '请选择合同方' }],
    serviceSite: [{ required: true, message: '请选择服务网点', trigger: ['change'] }],

    contact: [
      { required: true, message: '请输入联系人' },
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
    areaId: [{ required: true, message: '请选择网点地址' }],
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
    contactAddress: [{ required: true, message: '请输入详细地址' }],
    providerId: [{ required: true, message: '请选择服务站点' }],
    ownerUserName: [
      { required: true, message: '请选择站点负责人' },
      { min: 2, max: 30, message: '联系人必须在2到30个字符之间', trigger: 'blur' }
    ],
    customerId: [{ required: true, message: '请选择客户' }],

    projectOwnerUserIds: [{ required: true, message: '请选择工程负责人' }]
  }
}

export default {
  name: 'EditEngineeringDialog',
  components: {
    ProviderSelect,
    CustomerSelect,
    // ServeSelection,
    AreaSelection,
    // ImgUpload,
    HandleCustomerInfo,
    FormSelect,
    FileUpload
  },
  props: {
    dialogVisible: {
      type: Boolean,
      default: false
    },
    parentFormParams: {
      type: Object,
      default: () => {}
    }
  },
  data() {
    return {
      formRules: getRules.call(this),
      loading: false,
      stageTypeList: [],
      supervisorId: '',
      providerUsers: [],
      formParams: {
        projectOwnerUserIds: []
        // planTime: [],
      },
      selectRepairContentList: [],
      resultRepairContentList: [],
      applicationList: [],
      addressValue: '',
      clientStations: [], // 客户商列表

      serviceSiteList: [], // 网点列表
      projectTypeList: [], // 工程类型
      projectOwnerUserList: [], // 工程负责人
      providerList: [], // 客户商
      attachmentFiles: [], // 附件
      loading: false,
      isUpload: false
    }
  },
  computed: {
    currentUserNo() {
      return this.$store.getters.userNo
    },
    usePerformance() {
      return this.applicationList.includes('PERFORMANCE')
    },
    orderNo() {
      return this.$route.query.orderNo
    }
  },
  watch: {
    dialogVisible(newVal) {
      if (newVal) {
        this.initFormParams()
      }
    }
  },
  created() {
    this.getProjectTypeList()

    this.getCustomerServiceProviderList()
  },
  async mounted() {},
  methods: {
    // 初始化数据
    async initFormParams() {
      this.loading = true
      try {
        const data = await ApiEngineering.engineeringProjectDetail({ orderNo: this.orderNo })
        console.log({ data })
        await this.getEmployeeParentList(data.providerId) //工程师列表
        // 工程阶段
        await this.getStageTypeListInit(data.id)
        // console.log('this.stageTypeList1111', this.stageTypeList)
        // console.log('this.stageTypeList2222', data)
        // 工程阶段
        data.projectStageId = this.stageTypeList.find((item) => {
          return item.stageId === data.projectStageId
        }).stageId
        data.planTime = [data.startTimeDesc || '', data.endTimeDesc || ''] // 计划时间
        // 附件
        data.attachmentFiles.forEach((element) => {
          element.name = element.fileName
        })
        // 工程负责人
        data.projectOwnerUserNames = data.projectOwnerUserNames.split(',')
        data.projectOwnerUserIds = data.projectOwnerUserNames.map((item) => {
          return this.projectOwnerUserList.find((element) => {
            return element.name === item
          }).userNo
        })

        // this.formParams.contractCustomer = [this.formParams.customerTenantId || '']
        // this.formParams.serviceSite = [this.formParams.customerId || '']
        // 客户商名称
        data.customerTenantId = this.providerList.find((item) => {
          return item.name === data.customerTenantName
        }).customerTenantId
        //合同方
        await this.getCustomerTree(data.customerTenantId) // 合同方名称数据
        data.contractCustomer = getId(data.contractCustomerName, this.clientStations)
        //网点名称
        data.serviceSite = data.customerId
        await this.getCustomerPointList(data.contractCustomer) //网点名称数据
        // data.contractCustomer = '8475762201091092480'
        // console.log(getId('寿昌支行', this.clientStations))
        // 定义一个方法 返回  找到树里面的 id  通过传入的名字和树里面的name相等
        function getId(name, tree) {
          for (let i = 0; i < tree.length; i++) {
            if (tree[i].name === name) {
              return tree[i].id
            }
            if (tree[i].children) {
              const id = getId(name, tree[i].children)
              if (id) {
                return id
              }
            }
          }
        }
        const formParams = {
          id: data.id,
          name: data.name,
          projectTypeId: data.projectTypeId,
          projectStageId: data.projectStageId,
          planTime: data.planTime,
          attachmentFiles: data.attachmentFiles,
          memo: data.memo,
          attachmentFiles: data.attachmentFiles,
          customerTenantId: data.customerTenantId,
          serviceSite: this.getParentsById(this.serviceSiteList, data.customerId),
          customerId: data.customerId,
          contractCustomerId: data.contractCustomer,
          contractCustomer: this.getParentsById(this.clientStations, data.contractCustomer),
          contact: data.contact,
          contactTel: data.contactTel,
          provinceId: data.provinceId,
          cityId: data.cityId,
          areaId: data.areaId,
          contactAddress: data.contactAddress,
          providerId: data.providerId,
          ownerUserName: data.ownerUserName,
          projectOwnerUserIds: data.projectOwnerUserIds,
          ownerUserTel: data.ownerUserTel
        }
        this.formParams = JSON.parse(JSON.stringify(formParams))
        console.log('this.formParams', formParams)
        this.loading = false
      } catch (error) {
        console.log(error)
        this.$message.error(error.errMsg ? error.errMsg : '数据异常')
      } finally {
        this.loading = false
      }
      // this.getCustomerTree(this.formParams.customerTenantId)
      // this.getCustomerTree(this.formParams.customerTenantId) // 合同方
    },
    // 获取某一项的所有父节点的label值 list为树形结构的数据 id为回显节点的标识
    getParentsById(list, id) {
      for (let i in list) {
        if (list[i].id == id) {
          //这里的list[i].id中的id根据你的需求可进行改变
          //查询到就返回该数组对象的value
          return [list[i].id]
        }
        if (list[i].children) {
          let node = this.getParentsById(list[i].children, id)
          if (node !== undefined) {
            //查询到把父节把父节点加到数组前面
            node.unshift(list[i].id)
            return node
          }
        }
      }
    },
    async getEmployeeParentList(id) {
      try {
        const { result } = await ApiProvider.employeeParentList({ id })
        this.projectOwnerUserList = result
        console.log(this.projectOwnerUserList)
      } catch (error) {
        this.$message.error(error.errMsg)
      }
    },
    tapSubmit() {
      this.$refs['repairRef'].validate(async (valid) => {
        if (valid) {
          const queryParams = JSON.parse(JSON.stringify(this.formParams))
          queryParams.startTime = this.formParams.planTime[0]
          queryParams.endTime = this.formParams.planTime[1]

          // queryParams.attachmentFiles = this.attachmentFiles
          delete queryParams.planTime
          delete queryParams.serviceSite
          delete queryParams.contractCustomer
          // delete queryParams.province
          // delete queryParams.city
          // delete queryParams.area
          console.log(queryParams)
          try {
            const res = await ApiEngineering.engineeringProjectModify(queryParams)
            console.log(res)
            this.$message.success('修改成功')
            this.$emit('success')
            this.handleClose()
          } catch (err) {
            err.errMsg && this.$message.error(err.errMsg)
          }
        }
      })
    },
    findNameById(treeData, targetId) {
      // 遍历整个树形结构
      for (let node of treeData) {
        // 如果当前节点的id等于目标id，则返回当前节点的name
        if (node.id === targetId) {
          return node.name
        }
        // 如果当前节点有子节点，则递归查找子节点
        if (node.children) {
          const name = this.findNameById(node.children, targetId)
          // 如果在子节点中找到了对应id的name，则返回该name
          if (name) {
            return name
          }
        }
      }
      // 如果遍历完整个树都没找到对应id的name，则返回null或者适当的默认值
      return null
    },
    async changeProvider(id, currentInfo, code) {
      this.formParams.projectOwnerUserIds = []
      let foundNode
      for (const node of this.$refs.providerSelect.trees) {
        foundNode = this.findNodeInTree(node, id)
        if (foundNode) break
      }
      if (foundNode) {
        this.$set(this.formParams, 'providerId', foundNode.id)
        this.$set(this.formParams, 'ownerUserName', foundNode.adminName)
        this.$set(this.formParams, 'ownerUserTel', foundNode.adminContactTel)
      } else {
        this.formParams.ownerUserName = ''
        this.formParams.ownerUserTel = ''
      }
      if (id) {
        try {
          await this.getEmployeeParentList(id)
          this.loading = true
          let res = await ApiProvider.providerConfigModuleList({ providerId: id })
          this.applicationList = res.result
          this.loading = false
        } catch (error) {
          this.$message.error(error.errMsg)
        } finally {
          this.loading = false
        }
      } else {
        this.applicationList = []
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
    // 服务网点
    handleChange() {
      const nodeList = this.$refs.serviceSite.getCheckedNodes()
      if (nodeList && nodeList.length > 0) {
        this.$set(this.formParams, 'contactAddress', nodeList[0].data.address.replaceAll('$', '') || '')
        this.$set(this.formParams, 'contact', nodeList[0].data.contact || '')
        this.$set(this.formParams, 'contactTel', nodeList[0].data.contactTel || '')
        this.$set(this.formParams, 'provinceId', nodeList[0].data.province || '')
        this.$set(this.formParams, 'cityId', nodeList[0].data.city || '')
        this.$set(this.formParams, 'areaId', nodeList[0].data.area || '')
        this.$set(this.formParams, 'customerId', nodeList[0].data.id || '')
      }
    },
    // 选择服务商
    selectContractCustomer() {
      // 清空操作
      this.$set(this.formParams, 'contactAddress', '') // 清空详细地址
      this.$set(this.formParams, 'contact', '') // 清空联系人
      this.$set(this.formParams, 'contactTel', '') // 清空联系电话
      this.$set(this.formParams, 'provinceId', '') // 清空省
      this.$set(this.formParams, 'cityId', '') // 清空市
      this.$set(this.formParams, 'areaId', '') // 清空区
      this.$set(this.formParams, 'serviceSite', '') // 清空客户id
      this.$nextTick(() => {
        this.$refs['repairRef'].clearValidate()
      })
      const nodeList = this.$refs.selectContractCustomer.getCheckedNodes()
      if (nodeList.length > 0) {
        console.log(nodeList.at(0).data)
        this.getCustomerPointList(nodeList.at(0).data.id)
        this.$set(this.formParams, 'contractCustomerId', nodeList[0].data.id || '')
      }
    },
    // 合同方
    async getCustomerTree(customerTenantId) {
      // 清空合同方名称
      this.$set(this.formParams, 'contractCustomer', '') // 清空合同方名称
      this.$set(this.formParams, 'contactAddress', '') // 清空详细地址
      this.$set(this.formParams, 'contact', '') // 清空联系人
      this.$set(this.formParams, 'contactTel', '') // 清空联系电话
      this.$set(this.formParams, 'provinceId', '') // 清空省
      this.$set(this.formParams, 'cityId', '') // 清空市
      this.$set(this.formParams, 'areaId', '') // 清空区
      // this.$set(this.formParams, 'customerId', '') // 清空客户id
      this.$set(this.formParams, 'serviceSite', '') // 清空客户id
      this.$nextTick(() => {
        this.$refs['repairRef'].clearValidate()
      })
      if (!customerTenantId) return
      try {
        const res = await ApiInspection.getTreeWithCustomerTenant({
          customerTenantId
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
        console.log('合同方', this.clientStations)
      } catch (error) {
        this.$message.error(error.errMsg)
      }
    },
    // 网点
    async getCustomerPointList(customerId) {
      try {
        const res = await ApiInspection.getCustomerAllTree({ customerId })
        console.log('网点', res.result)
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
        this.serviceSiteList = res.result
      } catch (error) {
        this.$message.error(error.errMsg)
      }
    },
    // 工程类型
    async getProjectTypeList() {
      try {
        const { result } = await ApiBaseConfig.getTypeList()
        console.log('工程类型', result)
        this.projectTypeList = result
      } catch (error) {
        this.$message.error(error.errMsg)
      }
    },
    // 工程阶段(初始化展示)
    async getStageTypeListInit(projectId) {
      try {
        const result = await ApiEngineeringDelivery.getStageTypeList({ projectId })
        console.log('工程阶段1', result)
        this.stageTypeList = result
      } catch (error) {
        this.$message.error(error.errMsg)
      }
    },
    // 工程阶段(切换类型)
    async getStageTypeList(typeId) {
      this.$set(this.formParams, 'projectStageId', '')
      if (!typeId) return
      try {
        this.formParams.projectStageId = ''
        const { result } = await ApiBaseConfig.getTypeStageList({ typeId })
        console.log('工程阶段2', result)
        this.stageTypeList = result
      } catch (error) {
        this.$message.error(error.errMsg)
      }
    },
    // 服务商
    async getCustomerServiceProviderList() {
      try {
        const { result } = await ApiInspection.getCustomerServiceProviderList({})
        this.providerList = result
        console.log('客户商', result)
      } catch (error) {
        this.$message.error(error.errMsg)
      }
    },
    // 改变客户商名称
    // changecustomerTenantId(e) {
    //   let id
    //   this.providerList.forEach((item) => {
    //     item.id === e ? (id = item.customerTenantId) : ''
    //   })
    //   this.getCustomerTree(id)
    // },
    handleClose() {
      // resetField
      this.formParams = {}
      this.$nextTick(() => {
        this.$refs['repairRef'].clearValidate()
      })
      this.$emit('closeDialog', false)
      // 移除校验
    },
    // 文件上传状态
    uploadHandle(isUpload) {
      this.isUpload = isUpload
    }
  }
}
</script>
<style lang="scss">
@import '../style/orderCreate';
</style>
<style scoped lang="scss">
.itemTitle {
  display: inline-block;
  width: 150px !important;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.item {
  background: #f4f7fd;
  border-radius: 5px;
  height: 40px;
  line-height: 40px;
  font-size: 14px;
  white-space: nowrap;

  .itemTitle {
    width: 120px;
    display: inline-block;
    margin-left: 20px;
  }

  .input {
    display: inline-block;
    vertical-align: top;
  }

  .itemInfo {
    display: inline-block;
    margin-left: 20px;
    vertical-align: top;
  }

  .score {
    min-width: 60px;
    margin-right: 10px;
    display: inline-block;
    font-weight: bold;
    font-size: 16px;
    float: right;
    text-align: right;
  }

  .set {
    min-width: 60px;
    margin-right: 10px;
    display: inline-block;
    font-size: 13px;
    float: right;
    text-align: right;
  }
}
</style>
