<template>
  <div>
    <backToLastPage ref="backToLastPage" title="新建维修单" lastPageUrl="/repairOrder" />
    <div class="app-container main-page create-page">
      <div class="form-container" v-loading="loading">
        <h3>网点信息</h3>
        <repair-locations @changeProvider="changeProvider" ref="customerInfo" />
        <h3>报修信息</h3>
        <el-form size="normal" label-width="120px" ref="repairRef" :model="formParams" :rules="formRules">
          <div class="order-content">
            <!-- 服务场景 -->
            <el-form-item label="服务场景:" prop="sceneId">
              <el-select
                filterable
                v-model="formParams.sceneId"
                placeholder="请选择服务场景"
                @change="chanserviceScene"
              >
                <el-option
                  v-for="(item, index) in serviceSceneList"
                  :key="index"
                  :label="item.sceneName"
                  :value="item.id"
                />
              </el-select>
            </el-form-item>
            <!-- 服务场景 -->
            <el-form-item label="设备名称:">
              <el-input v-model="formParams.deviceAliasName" placeholder="请输入设备别名" />
            </el-form-item>
            <el-form-item label="设备类型:" prop="deviceNameId">
              <el-select filterable v-model="formParams.deviceNameId" placeholder="请选择设备" @change="changeDevice">
                <el-option v-for="(item, index) in deviceList" :key="index" :label="item.name" :value="item.id" />
              </el-select>
            </el-form-item>
            <el-form-item label="故障类型:" prop="faultTypeId">
              <el-select filterable v-model="formParams.faultTypeId" placeholder="请选择故障类型">
                <el-option v-for="(item, index) in deviceFaultList" :key="index" :label="item.name" :value="item.id" />
              </el-select>
            </el-form-item>
            <el-form-item label="预约上门时间:" prop="visitTime">
              <el-date-picker
                v-model="formParams.visitTime"
                type="datetime"
                :picker-options="{ disabledDate: disabledDate, step: '00:15' }"
                format="yyyy-MM-dd HH:mm"
                default-time="12:00:00"
                placeholder="请选择上门时间"
              />
            </el-form-item>
            <FormSelect
              filterable
              prop="priorityLevel"
              title="工单优先级"
              v-model="formParams.priorityLevel"
              :options="orderPriorityList"
            />
            <el-form-item label="故障描述:" prop="description">
              <el-input type="textarea" :row="4" v-model="formParams.description" placeholder="请输入200字以内的描述" />
            </el-form-item>

            <el-form-item label="故障照片:">
              <span>最多九张</span>
            </el-form-item>
            <el-form-item prop="faultImgList">
              <img-upload :file-list.sync="faultImgList" :limit="9" />
            </el-form-item>
          </div>

          <div class="serve-station">
            <h3 class="content-title">负责站点</h3>
            <el-form-item label="服务站点:" prop="providerId">
              <provider-select
                ref="providerSelect"
                style="width: 100%"
                :clearable="false"
                v-model="formParams.providerId"
                @change="changeProvider"
              />
            </el-form-item>
            <el-form-item label="站点负责人:">
              <el-input v-model="formParams.ownerUserName" placeholder="站点负责人" disabled />
            </el-form-item>

            <!-- 工单绩效预估 -->
            <template v-if="usePerformance">
              <div class="flex-space-between">
                <h3>工单绩效预估</h3>
                <span class="score mr20"> {{ performanceContentsTotal }}</span>
              </div>

              <!-- 量化绩效 -->
              <div class="collapse" v-if="hasQuantitativePerformance">
                <div class="collapse-item" @click="quantizationContentShow = !quantizationContentShow">
                  <div class="item-action fc">
                    <i class="el-icon-caret-right" :class="{ 'el-icon-show': quantizationContentShow }"></i>
                    <p class="item-action-title">
                      量化绩效
                      <!-- <el-button class="ml14" type="text" @click.stop="handleAddEquipment">添加所需器材</el-button> -->
                    </p>
                    <span class="total-score"> 预估合计：{{ quantizationTotal }}</span>
                  </div>
                  <div @click.stop class="item-content" :class="{ 'item-content-show': quantizationContentShow }">
                    <el-button class="ml14" type="text" @click.stop="handleAddEquipment">添加所需器材</el-button>
                    <el-table :data="auxiliaryEquipments" style="width: 100%">
                      <el-table-column prop="typeName" label="工作指标" min-width="180" />
                      <el-table-column prop="score" label="服务站绩效基础值（分）" min-width="180" />
                      <el-table-column prop="scale" label="比例值系数P" min-width="180" />
                      <el-table-column label="数量（个）" min-width="180">
                        <template slot-scope="scope">
                          <el-input-number
                            :key="`auInstallQuantity${scope.index + 1}`"
                            v-model="scope.row.typeCount"
                            placeholder="请输入"
                            :min="1"
                            :max="100000"
                            step-strictly
                            :step="1"
                            size="mini"
                            :precision="0"
                            controls-position="right"
                          />
                        </template>
                      </el-table-column>
                      <el-table-column prop="address" label="小计" min-width="180">
                        <template slot-scope="scope">
                          {{ turnToRightNumber((scope.row.typeCount * scope.row.score) / scope.row.scale) }}
                        </template>
                      </el-table-column>
                      <el-table-column prop="address" label="操作" min-width="180">
                        <template slot-scope="scope">
                          <el-button type="danger" size="mini" @click="handleDelete(scope.$index, scope.row)"
                            >删除</el-button
                          >
                        </template>
                      </el-table-column>
                    </el-table>
                  </div>
                </div>
              </div>

              <!-- 非量化绩效 -->
              <div class="collapse">
                <div class="collapse-item" @click="nonQuantizationContentShow = !nonQuantizationContentShow">
                  <div class="item-action fc">
                    <i class="el-icon-caret-right" :class="{ 'el-icon-show': nonQuantizationContentShow }"></i>
                    <p class="item-action-title">非量化绩效</p>
                    <span class="total-score"> 预估合计：{{ estimatedTotal }}</span>
                  </div>
                  <div @click.stop class="item-content" :class="{ 'item-content-show': nonQuantizationContentShow }">
                    <el-form-item label="工作内容：">
                      <el-select
                        v-model="selectRepairContentList"
                        placeholder="请选择工作内容"
                        multiple
                        collapse-tags
                        @change="changeRepairContent"
                      >
                        <el-option-group v-for="group in repairContentList" :key="group.label" :label="group.label">
                          <el-option
                            v-for="item in group.options"
                            :key="item.value"
                            :disabled="item.disabled"
                            :label="item.label"
                            :value="item.value"
                          >
                          </el-option>
                        </el-option-group>
                      </el-select>
                      <div class="baseItem">
                        <div v-for="(item, index) in estimatedPerformanceContents" :key="index" class="item">
                          <span class="itemTitle">{{ item.name || item.typeName }}</span>
                          <div class="input">
                            <span class="score item-scale">{{ turnToRightNumber(item.score / item.scale) }}</span>
                            <el-input-number
                              :key="`estimatedPerformanceContents${index}`"
                              controls-position="right"
                              size="mini"
                              v-model="item.typeCount"
                              placeholder="请输入"
                              :min="0"
                              :max="item.type == 1 ? 1 : 99999999"
                              step-strictly
                              :step="1"
                              style="width: 100px"
                            ></el-input-number>
                            <sub>{{ getUnit(item) }}</sub>
                          </div>
                          <span class="itemInfo">
                            <span class="score">
                              {{ turnToRightNumber((item.typeCount * item.score) / item.scale) }}
                            </span>
                          </span>
                        </div>
                      </div>
                    </el-form-item>
                  </div>
                </div>
              </div>
            </template>

            <el-form-item>
              <el-button @click="$router.replace({ path: '/repairOrder' })">返回</el-button>
              <el-button type="primary" @click="tapSubmit">提交</el-button>
            </el-form-item>
          </div>
        </el-form>
      </div>
    </div>
    <!-- 新库存器材选择添加弹窗 -->
    <add-tabs-equipment-dialog
      :disabledEquipmentList="auxiliaryEquipments"
      :isShowDialog.sync="isShowAddTabsEquipmentDialog"
      @success="addEquipmentBack"
    />
  </div>
</template>

<script>
import AddTabsEquipmentDialog from '@/views/eventOrder/order/audit/addTabsEquipmentDialog.vue'

import backToLastPage from '@/components/backToLastPage/index'
import ImgUpload from '@/components/imgUpload/mutiple'
import AreaSelection from '../../components/areaSelection/index'
import ServeSelection from './components/serveSelection'
import ApiDevice from '@/apis/device'
import ApiRepair from '@/apis/repair'
import ApiProvider from '@/apis/provider'
import ApiCustomer from '@/apis/customer'
import { phoneValidator } from '@/utils/validators'
import CustomerSelect from '../../components/customerSelect/index'
import ProviderSelect from '../../components/providerSelect/index'
import Utils from '@/utils'
import UtilsTool from '@/utils/tool'
import HandleCustomerInfo from './components/handleCustomerInfo.vue'
import ApiOrder from '@/apis/order'
import { FormSelect } from '@/components/form'
import { orderPriorityList } from './formdes'
import dayjs from 'dayjs'
import RepairLocations from './components/RepairLocations.vue'
import ApiBaseInfo from '@/apis/baseInfo'
const faultTypes = [
  { label: '摄像头损坏', prop: '1' },
  { label: '线路短路', prop: '2' },
  { label: '电压共计不足', prop: '3' }
]

function getRules() {
  return {
    // maintenanceId: ''
    sceneId: [{ required: true, message: '请选择服务场景' }], // 服务场景
    deviceNameId: [{ required: true, message: '请选择设备' }],
    faultTypeId: [{ required: true, message: '请选择故障类型' }],
    visitTime: [{ required: true, message: '请选择上门时间' }],
    priorityLevel: [{ required: true, message: '请选择工单优先级' }],
    description: [{ required: false }],
    faultImgList: [{ required: false }],
    contact: [{ required: true, message: '请输入联系人' }],
    contactTel: [{ required: true, validator: phoneValidator }],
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
    detailAddress: [{ required: true, message: '请输入详细地址' }],
    customerId: [{ required: true, message: '请选择客户' }],
    providerId: [{ required: true, message: '请选择服务站点' }],
    ownerUserNo: [{ required: true, message: '请选择负责人' }]
  }
}

export default {
  name: 'repairCreate',
  components: {
    backToLastPage,
    ProviderSelect,
    CustomerSelect,
    ServeSelection,
    AreaSelection,
    ImgUpload,
    HandleCustomerInfo,
    FormSelect,
    RepairLocations,
    AddTabsEquipmentDialog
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
      faultImgList: [],
      contactAddress: '',
      supervisorId: '',
      providerUsers: [],
      formParams: {
        // maintenanceId: '', //巡检项目
        sceneId: '', //服务场景
        deviceNameId: '', //设备名称
        faultTypeId: '', //故障类型
        visitTime: '', //预约上门时间
        description: '', //故障描述
        faultImgList: [], //故障图片
        customerId: '',
        contact: '',
        contactTel: '',
        provinceId: '',
        cityId: '',
        areaId: '',
        detailAddress: '', //详细地址
        providerId: '', //服务站点
        ownerUserNo: '', //负责人
        priorityLevel: 'NORMAL' //工单优先级
      },
      baseList: [{}],
      repairContentList: [],
      selectRepairContentList: [],
      resultRepairContentList: [],
      applicationList: [],
      serviceSceneList: [], // 服务场景列表
      performanceContents: [],
      performanceDialogVisible: false, // 工作内容弹窗,
      repairContentList: [],
      performanceIds: [],
      nonQuantizationContentShow: false,
      estimatedPerformanceContents: [],
      selectRepairContentListTimer: null,
      quantizationContentShow: false,
      auxiliaryEquipments: [],
      isShowAddTabsEquipmentDialog: false
    }
  },
  watch: {
    async usePerformance(newVal) {
      if (newVal) {
        await this.getPerformanceTypeList()
        await this.getPerformanceOrderDefaultDoorFee()
      }
    },
    'formParams.providerId': {
      handler(newVal) {
        if (newVal) {
          this.selectRepairContentList = []
          this.auxiliaryEquipments = []
        }
      }
    },
    selectRepairContentList: {
      deep: true,
      handler(newVal, oldVal) {
        // 防抖处理，避免频繁触发
        if (this.selectRepairContentListTimer) {
          clearTimeout(this.selectRepairContentListTimer)
        }
        this.selectRepairContentListTimer = setTimeout(() => {
          this.updateEstimatedPerformanceContents()
        }, 100)
      }
    }
  },
  computed: {
    // 是否量化绩效
    hasQuantitativePerformance() {
      return this.applicationList.includes('QUANTITATIVE_PERFORMANCE')
    },
    currentUserNo() {
      return this.$store.getters.userNo
    },
    usePerformance() {
      return this.applicationList.includes('PERFORMANCE')
    },
    // 工单预估合计（非量化）
    estimatedTotal() {
      const sum = this.estimatedPerformanceContents.reduce(
        (total, item) => total + (item.typeCount * item.score) / item.scale,
        0
      )
      return this.turnToRightNumber(sum)
    },
    // 量化绩效总分
    quantizationTotal() {
      return this.turnToRightNumber(
        this.auxiliaryEquipments.reduce(
          (total, item) => total + this.turnToRightNumber((item.typeCount * item.score) / (item.scale || 1)),
          0
        )
      )
    },
    // 考核总分
    performanceContentsTotal() {
      return this.turnToRightNumber(this.quantizationTotal + this.estimatedTotal)
    }
  },
  mounted() {
    this.queryBaseScore()
    this.initData()
  },
  beforeDestroy() {
    // 清理定时器，避免内存泄漏
    if (this.selectRepairContentListTimer) {
      clearTimeout(this.selectRepairContentListTimer)
      this.selectRepairContentListTimer = null
    }
  },
  methods: {
    async handleDelete($index, row) {
      await this.$esConfirm({ content: `确定删除当前器材？` })

      this.auxiliaryEquipments.splice($index, 1)
    },
    addEquipmentBack(result) {
      this.auxiliaryEquipments = result.map((item) => {
        return {
          ...item.performanceInfo,
          typeCount: 1
        }
      })
    },
    // 1.1 添加设备
    handleAddEquipment() {
      this.isShowAddTabsEquipmentDialog = true
    },
    //1.3 获取工作内容内容列表
    async getPerformanceTypeList() {
      try {
        const data = await ApiOrder.performanceTypeList({
          orderType: 1,
          providerId: this.formParams.providerId
        })
        data.result.forEach((item) => {
          item.typeId = item.id
          item.value = item.id
          item.label = item.name
          item.id = null
          item.typeCount = 1
        })

        const baseList = data.result.filter((v) => v.type === 1)
        const settingList = data.result.filter((v) => v.type === 0)
        const repairContentList = []
        if (baseList.length) {
          repairContentList.push({ label: '基础指标', options: baseList })
        }
        if (settingList.length) {
          repairContentList.push({ label: '设定指标', options: settingList })
        }
        this.repairContentList = repairContentList
      } catch (error) {
        error.errMsg && this.$message.error(error.errMsg)
      }
    },
    // 获取上门费
    async getPerformanceOrderDefaultDoorFee() {
      try {
        let data = await ApiOrder.performanceOrderDefaultDoorFee({})
        this.repairContentList.at(0).options.push({
          ...data,
          typeId: data.typeId,
          value: data.id,
          label: data.typeName,
          typeCount: 1
        })
      } catch (error) {
        error.errMsg && this.$message.error(error.errMsg)
      }
    },
    // 获取故障类型
    chanserviceScene(val) {
      this.formParams.deviceNameId = ''
      this.deviceList = []
      this.formParams.faultTypeId = ''
      this.deviceFaultList = []

      this.queryDeviceFaultList()
    },
    initData() {
      const now = dayjs() // 当前时间
      const timePlus3Hours = now.add(3, 'hour') // 当前时间加 3 小时
      this.formParams.visitTime = timePlus3Hours.format('YYYY-MM-DD HH:mm')
    },
    changeTypeCount(item) {
      item.calcScore = this.turnToRightNumber((item.score * item.typeCount) / item.scale)
      this.resultRepairContentList = JSON.parse(JSON.stringify(this.resultRepairContentList))
    },

    selectObjectsById(list1, list2) {
      return list1.filter((obj) => list2.includes(obj.id))
    },

    turnToRightNumber(x) {
      if (isNaN(x)) return x
      return Math.round(+x * 100) / 100
    },

    // 获取单位
    getUnit(val) {
      return '个'
    },

    // 预估绩效数量改变事件
    changeEstimatedScore(item) {
      // 确保 typeCount 是有效数字
      const typeCount = Math.max(0, parseInt(item.typeCount) || 0)
      const score = item.score || 0
      const scale = item.scale || 1

      // 使用 $set 确保响应式更新
      this.$set(item, 'typeCount', typeCount)
      this.$set(item, 'calcScore', this.turnToRightNumber((typeCount * score) / scale))

      // 同步更新 resultRepairContentList 中对应的项目
      const targetIndex = this.resultRepairContentList.findIndex((v) => v.name === item.name)
      if (targetIndex !== -1) {
        this.$set(this.resultRepairContentList, targetIndex, {
          ...this.resultRepairContentList[targetIndex],
          typeCount,
          calcScore: this.turnToRightNumber((typeCount * score) / scale)
        })
      }
    },

    // 优化后的更新预估绩效内容方法
    updateEstimatedPerformanceContents() {
      if (!Array.isArray(this.repairContentList) || !Array.isArray(this.selectRepairContentList)) {
        this.estimatedPerformanceContents = []
        return
      }

      // 创建选中项的映射，提高查找效率
      const selectedItemsMap = new Set(this.selectRepairContentList)
      // 创建现有内容的映射，用于保留已更新的 typeCount
      const existingContentsMap = new Map()
      this.estimatedPerformanceContents.forEach((item) => {
        existingContentsMap.set(item.name, item)
      })

      // 一次性遍历所有选项，避免嵌套循环
      const newEstimatedContents = []

      for (const group of this.repairContentList) {
        if (Array.isArray(group.options)) {
          for (const item of group.options) {
            if (selectedItemsMap.has(item.value)) {
              const score = item.score || 0
              const scale = item.scale || 1

              // 保留已更新的 typeCount，如果没有则使用默认值
              const existingItem = existingContentsMap.get(item.label)
              const typeCount = existingItem ? existingItem.typeCount : item.typeCount || 0

              newEstimatedContents.push({
                name: item.label,
                typeName: item.label,
                score,
                scale,
                type: item.type || 0,
                typeId: item.typeId || 0,
                typeCount,
                calcScore: this.turnToRightNumber((typeCount * score) / scale)
              })
            }
          }
        }
      }

      this.estimatedPerformanceContents = newEstimatedContents
    },

    changeRepairContent() {
      // 复用优化后的逻辑
      this.updateEstimatedPerformanceContents()

      // 更新 resultRepairContentList
      this.resultRepairContentList = this.estimatedPerformanceContents.map((item) => ({
        ...item,
        calcScore: this.turnToRightNumber((item.score * item.typeCount) / item.scale)
      }))
    },

    async queryBaseScore() {
      let res = await ApiOrder.performanceTypeList({ orderType: 1, type: 1, calcType: 1 })
      this.baseList = res.result
    },
    changeCustomer(item, node) {
      //拿到node回显值
      this.formParams.provinceId = node.province
      this.formParams.cityId = node.city
      this.formParams.areaId = node.area
      this.formParams.detailAddress = Utils.getDetailAddress(node.address)
      //下面两个值其实是可输入，清不清随便
      this.formParams.contact = node.contact || ''
      this.formParams.contactTel = node.contactTel || ''
      if (this.formParams.customerId) {
        //另外需要请求下客户详情
        ApiCustomer.customerDetail({ id: this.formParams.customerId }).then((res) => {
          this.$log('provider', res)
          if (res && res.providerId) {
            this.formParams.providerId = res.providerId
            //代码修改了 providerId 需要调用change
            this.changeProvider(res.providerId)
          }
        })
      }
    },
    tapSubmit() {
      let data = null
      if (this.$refs.customerInfo) {
        data = this.$refs.customerInfo.validationFormParams()
      }
      if (!data) {
        return
      }
      this.$refs['repairRef'].validate((valid) => {
        if (valid) {
          const queryParams = {
            ...this.formParams,
            ...data.query
          }

          this.contactAddress = data.contactAddress
          if (Array.isArray(this.contactAddress) && this.contactAddress.length) {
            queryParams.provinceInfo = this.contactAddress[0]
            queryParams.cityInfo = this.contactAddress[1]
            queryParams.areaInfo = this.contactAddress[2]
          }
          queryParams.faultImgList = this.faultImgList.map((item) => item.url)
          this.loading = true
          if (this.usePerformance) {
            // 添加非量化绩效
            queryParams.performanceContents = [...this.estimatedPerformanceContents]
            if (this.hasQuantitativePerformance) {
              // 添加量化绩效
              queryParams.quantitativePerformanceContents = [...this.auxiliaryEquipments]
            }
          }
          ApiRepair.orderCreate(queryParams)
            .then(() => {
              this.$message.success('维修单创建成功')
              this.loading = false
              this.$router.replace({ path: '/repairOrder' })
            })
            .catch((err) => {
              this.loading = false
              err.errMsg && this.$message.error(err.errMsg)
            })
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
    async changeProvider(id, currentInfo) {
      // 切换网点
      if (currentInfo && currentInfo.id) {
        this.serviceSceneList = []
        this.deviceList = []
        this.deviceFaultList = []
        if (this.formParams && typeof this.formParams === 'object') {
          this.$set(this.formParams, 'sceneId', '')
          this.$set(this.formParams, 'deviceNameId', '')
          this.$set(this.formParams, 'faultTypeId', '')
        }
        this.queryServiceSceneList(currentInfo.id) // 查询服务场景list
      }

      let foundNode
      for (const node of this.$refs.providerSelect.trees) {
        foundNode = this.findNodeInTree(node, id)
        if (foundNode) break
      }
      if (foundNode) {
        this.formParams.providerId = foundNode.id
        this.formParams.ownerUserName = foundNode.adminName
        this.formParams.ownerUserTel = foundNode.adminContactTel
      } else {
        this.formParams.ownerUserName = ''
        this.formParams.ownerUserTel = ''
      }
      if (id) {
        this.loading = true
        let res = await ApiProvider.providerConfigModuleList({ providerId: id })
        this.applicationList = res.result
        this.loading = false
      } else {
        this.applicationList = []
      }
      // this.queryServiceSceneList(currentInfo.id) // 查询服务场景list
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
    // 获取服务场景list
    async queryServiceSceneList(orgId) {
      const res = await ApiBaseInfo.serviceSceneProviderListAPI({ orgId })
      this.serviceSceneList = res
      console.log('选择通用')
      // this.serviceSceneList. 找到label=通用， 并选择 通用
      const ind = this.serviceSceneList.findIndex((v) => v.id === '10000')
      if (ind !== -1) {
        this.formParams.sceneId = this.serviceSceneList[ind].id
        this.chanserviceScene()
      }
    },
    // 获取故障类型list
    async queryDeviceFaultList() {
      try {
        const res = await ApiBaseInfo.serviceSceneContentListAPI({
          sceneId: this.formParams.sceneId,
          type: 1 //查询类型，【1-设备类型，2-故障类型】
        })
        this.deviceList = res || []
      } catch (error) {
        error.errMsg && this.$message.error(error.errMsg)
      }
      // this.loading = true
      // ApiDevice.deviceFaultList({ type: 2 })
      //   .then((res) => {
      //     this.loading = false
      //     this.$log(res)
      //     this.deviceList = res.result || []
      //   })
      //   .catch((err) => {
      //     this.loading = false
      //     err.errMsg && this.$message.error(err.errMsg)
      //   })
    },
    async changeDevice() {
      this.formParams.faultTypeId = ''
      this.deviceFaultList = []
      try {
        const res = await ApiBaseInfo.serviceSceneContentListAPI({
          sceneId: this.formParams.sceneId,
          pid: this.formParams.deviceNameId,
          type: 2 //查询类型，【1-设备类型，2-故障类型】
        })
        this.deviceFaultList = res || []
      } catch (error) {
        error.errMsg && this.$message.error(error.errMsg)
      }
      // this.formParams.faultTypeId = ''
      // this.deviceFaultList = []
      // if (this.formParams.deviceNameId) {
      //   ApiDevice.deviceFaultList({ type: 3, pid: this.formParams.deviceNameId })
      //     .then((res) => {
      //       this.deviceFaultList = res.result
      //     })
      //     .catch((err) => {
      //       err.errMsg && this.$message.error(err.errMsg)
      //     })
      // }
    }
  }
}
</script>
<style lang="scss">
@import './style/orderCreate';
</style>
<style scoped lang="scss">
.app-container {
  padding: 0 20px 20px;
  height: calc(100vh - 56px);
  overflow-y: auto;
  background-color: transparent;
  .form-container {
    background-color: #fff;
    margin-top: 20px;
    padding-left: 50px;

    h3 {
      margin-left: 20px;
      margin-bottom: 20px;
      position: relative;
    }
    h3::after {
      content: '';
      display: inline-block;
      width: 5px;
      height: 18px;
      position: absolute;
      background-color: #366dfd;
      left: -17px;
      top: 3px;
      border-radius: 2px;
    }
    .left {
      padding-right: 80px;
      width: 50%;
      border-right: 5px solid #ebeef5;
      box-sizing: border-box;
      margin-right: 50px;
    }
    .right {
      // padding-right: 80px;
      // flex-shrink: 0;
      width: 45%;
    }
  }
}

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
    color: #4e7cff;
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

.collapse {
  padding: 0 20px;
  margin-bottom: 20px;
  .collapse-item {
    margin-bottom: 20px;
    cursor: pointer;
    width: 100%;
    background: linear-gradient(180deg, #f7f9fc 0%, rgba(247, 249, 252, 0) 100%);
    border-radius: 8px;
    border: 1px solid #dfe3ea;
    box-sizing: border-box;
    padding: 0 16px;
    transition: all 0.3s ease-in-out;

    .item-action {
      height: 54px;
      display: flex;
      align-items: center;

      .el-icon-caret-right {
        font-size: 16px;
        color: #9ea4ab;
        transition: all 0.3s ease-in-out;
      }

      .el-icon-show {
        transform: rotate(90deg);
      }

      .item-action-title {
        font-weight: 600;
        font-size: 16px;
        color: #000000;
        padding-left: 10px;
        user-select: none;
      }

      .total-score {
        margin-left: auto;
        color: #4e7cff;

        font-size: 14px;
      }
    }

    .item-content {
      height: 0;
      overflow: hidden;
    }

    .item-content-show {
      height: auto;
      margin-bottom: 12px;
      border-bottom: none;
      border-radius: 5px;
    }
  }
}
.score {
  min-width: 60px;
  margin-right: 10px;
  display: inline-block;
  font-weight: bold;
  font-size: 16px;
  float: right;
  text-align: right;
  color: #4e7cff;
}
</style>
