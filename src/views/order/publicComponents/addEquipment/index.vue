<!--
 * @Descripttion: 器材信息
 * @Author: hehua
 * @Date: 2024-06-04 18:00:24
 * @LastEditors: hehua
 * @LastEditTime: 2024-08-08 15:10:21
-->
<template>
  <div class="equipmentList" v-if="showPage" v-loading="pageLoading">
    <div class="repairContainer-titleBox fbc">
      <p class="repairContainer-title">
        器材信息
        <template v-if="finishStatus">
          <el-button
            v-if="isOrderFinishedAndSettled"
            class="revision-btn"
            type="primary"
            size="mini"
            @click="refreshRevision"
          >
            刷新信息化库存
          </el-button>
          <el-button v-if="readOnly" class="revision-btn" type="primary" size="mini" @click="getRevision"
            >信息化器材修订</el-button
          >
        </template>
        <!-- <template v-if="isOrderFinishedAndSettled"> -->
        <!-- </template> -->
      </p>
    </div>
    <!-- 工程单器材合并清单（工程项目特有） -->
    <div class="equipmentTableMerge" v-if="orderType == 5">
      <div class="labelBox fc">
        <p class="equipmentTableMerge-label">工程单器材合并清单：</p>
        <el-popover placement="top-start" title="说明" width="600" trigger="click">
          <div>
            <p>1、合并原则：当这四个属性（器材名称、品牌、型号和来源）完全一致时，器材才被视为相同并进行合并；</p>
            <p>2、备注整合：对于合并的器材，需要将它们各自的备注信息进行整合；</p>
          </div>
          <el-button slot="reference" size="text">
            <svg-icon class="fliter-item-icon" icon-class="illustrate" />
          </el-button>
        </el-popover>
      </div>
      <elf-table is-sort :column-rules="balanceTableRule" bold-head :data="allEquipeList" align="left"> </elf-table>
    </div>

    <el-form-item v-if="moduleConfig.includes('INFORMATIZATION')" label="选择项目：">
      <el-select
        v-model="form.projectCode"
        size="small"
        filterable
        :disabled="readOnly"
        reserve-keyword
        placeholder="请选择所属项目编号"
        :loading="remoteLoading"
        clearable
        @change="projectCodeChange"
      >
        <el-option
          v-for="item in settledNeedProjectList"
          :key="item.projectCode"
          :label="item.projectName"
          :value="item.projectCode"
        >
        </el-option>
      </el-select>
    </el-form-item>
    <el-form-item class="equipmentList" label="选择器材：">
      <el-button
        v-if="moduleConfig.includes('INFORMATIZATION')"
        icon="el-icon-plus"
        size="mini"
        :disabled="readOnly"
        @click="addInEquipment()"
        >信息化器材</el-button
      >
      <!-- <el-button
        :disabled="readOnly"
        v-if="moduleConfig.includes('EQUIPMENT')"
        icon="el-icon-plus"
        size="mini"
        @click="addAuEquipment()"
        >库存器材1</el-button
      > -->
      <el-button
        v-if="moduleConfig.includes('EQUIPMENT')"
        icon="el-icon-plus"
        size="mini"
        :disabled="readOnly"
        @click="addAuEquipment(false)"
        >我的库存器材</el-button
      >
      <el-button
        :disabled="readOnly"
        v-if="moduleConfig.includes('EQUIPMENT')"
        icon="el-icon-plus"
        size="mini"
        @click="addAuEquipment(true)"
        >协同库存器材</el-button
      >
      <el-button icon="el-icon-plus" size="mini" :disabled="readOnly" @click="() => addBalance()"
        >其他结算器材</el-button
      >
      <div style="margin-left: -70px; margin-right: 50px">
        <elf-table
          ref="elfTable"
          :column-rules="auditDialogAuTableRules"
          bold-head
          :data="equipmentsList"
          align="left"
          :stript="true"
          isSort
        >
          <template slot="name" slot-scope="{ row }">
            <el-input :disabled="readOnly" :maxlength="64" v-if="row.type === 3" v-model="row.name"></el-input>
            <span v-else>{{ row.name || '--' }}</span>
          </template>
          <template slot="brand" slot-scope="{ row }">
            <el-input :disabled="readOnly" :maxlength="64" v-if="row.type === 3" v-model="row.brand"></el-input>
            <span v-else>{{ row.brand || '--' }}</span>
          </template>
          <template slot="modelNumber" slot-scope="{ row }">
            <el-input :disabled="readOnly" :maxlength="64" v-if="row.type === 3" v-model="row.modelNumber"></el-input>
            <span v-else>{{ row.modelNumber || '--' }}</span>
          </template>
          <template slot="unit" slot-scope="{ row }">
            <el-input :disabled="readOnly" :maxlength="64" v-if="row.type === 3" v-model="row.unit"></el-input>
            <span v-else>{{ row.unit || '--' }}</span>
          </template>
          <template slot="installQuantity" slot-scope="scope">
            <!-- <template v-if="scope.row.type === 1 && readOnly"> -->
            <!-- 可读库存 -->
            <el-input-number
              :disabled="true"
              :key="`readAuInstallQuantity${scope.index}`"
              v-model="scope.row.installQuantity"
              placeholder="请输入"
              :min="0"
              :max="100000"
              step-strictly
              :step="1"
              size="mini"
              :precision="0"
              controls-position="right"
              style="width: 70px"
            >
            </el-input-number>
          </template>

          <!-- 库存 -->
          <template slot="canUsedQuantity" slot-scope="scope">
            <div
              v-if="!readOnly && scope.row.type === 1"
              :class="{ colorRed: scope.row.oldInstallQuantity > scope.row.canUsedQuantity }"
            >
              <span v-if="scope.row.canUsedQuantity !== undefined">{{ scope.row.canUsedQuantity }}</span>
            </div>
            <div v-else>{{ scope.row.canUsedQuantity }}</div>
          </template>
          <!-- 可读库存 -->
          <!-- 修订 -->
          <!-- <template v-else>
              <el-input-number
                :disabled="readOnly"
                :key="`auInstallQuantity${scope.index + 1}`"
                v-model="scope.row.installQuantity"
                placeholder="请输入"
                :min="0"
                :max="scope.row.cooperateDataFlag ? scope.row.canUsedQuantity : 100000"
                step-strictly
                :step="1"
                size="mini"
                :precision="0"
                controls-position="right"
                style="width: 70px"
              >
              </el-input-number>
              <div
                v-if="scope.row.type === 1"
                :class="{ colorRed: scope.row.installQuantity > scope.row.storeQuantity }"
              >
                <span v-if="scope.row.storeQuantity !== undefined">库存：{{ scope.row.storeQuantity }} </span>
              </div>
              <div v-if="scope.row.type === 2 && scope.row.cooperateDataFlag">
                库存：{{ scope.row.canUsedQuantity }}
              </div>
            </template> -->
          <!-- 修订 -->
          <!-- </template> -->

          <!-- 出库数量 -->

          <template slot="outStoreQuantity" slot-scope="scope">
            <el-input-number
              :disabled="readOnly"
              @change="handleInstallQuantityChange(scope.row)"
              :key="`outStoreQuantity${scope.index}`"
              v-model="scope.row.outStoreQuantity"
              placeholder="请输入"
              :min="0"
              :max="readOnly ? 10000 : scope.row.canUsedQuantity"
              step-strictly
              :step="1"
              size="mini"
              :precision="0"
              controls-position="right"
              style="width: 70px"
            >
              <!-- <span v-if="scope.row.canUsedQuantity">库存：{{ scope.row.canUsedQuantity }}</span> -->
            </el-input-number>
          </template>
          <!-- 虚拟出库 -->
          <template slot="virtualOutStoreQuantity" slot-scope="scope">
            <el-input-number
              :disabled="readOnly"
              @change="handleInstallQuantityChange(scope.row)"
              :key="`virtualOutStoreQuantity${scope.index}`"
              v-model="scope.row.virtualOutStoreQuantity"
              placeholder="请输入"
              :min="0"
              :max="10000"
              step-strictly
              :step="1"
              size="mini"
              :precision="0"
              controls-position="right"
              style="width: 70px"
            >
            </el-input-number>
          </template>
          <template slot="settled" slot-scope="{ row }">
            <el-switch :disabled="row.type == 3 || revisionFlag" v-model="row.settled" />
          </template>
          <!-- 甲供 -->
          <template slot="reused" slot-scope="{ row }">
            <el-tag v-if="row.cooperateDataFlag">甲供</el-tag>
            <el-switch v-else :disabled="row.type == 3 || revisionFlag" v-model="row.reused" />
          </template>
          <!-- 甲供 -->
          <template slot="memo" slot-scope="{ row }">
            <el-input :disabled="readOnly" :maxlength="200" v-model="row.memo"></el-input>
          </template>
          <template slot="operation" slot-scope="scope">
            <el-button
              v-if="!readOnly"
              type="text"
              style="color: red"
              :disabled="readOnly"
              @click="deleteEquipment(scope.row)"
              >删除</el-button
            >
            <span v-else>--</span>
          </template>
          <template slot="type" slot-scope="{ row }">
            <span v-if="row.type == 1">信息化</span>
            <span v-if="row.type == 2">
              <span v-if="row.cooperateDataFlag">协同库存</span>
              <span v-else>我的库存</span>
            </span>
            <span v-if="row.type == 3">其他结算</span>
          </template>
        </elf-table>
      </div>
    </el-form-item>
    <!-- 同步信息化 -->
    <el-form-item label="是否收费：" prop="settledNeed">
      <el-radio :disabled="readOnly" v-model="form.settledNeed" label="需要结算">收费</el-radio>
      <el-radio :disabled="readOnly" v-model="form.settledNeed" label="不需要结算">免费</el-radio>
    </el-form-item>
    <!-- 库存器材弹窗 -->
    <AuEquipmentDialog ref="auEquipmentDialog" @success="addEquipmentBack"></AuEquipmentDialog>
    <!-- 新库存器材选择添加弹窗 -->
    <add-tabs-equipment-dialog
      :disabledEquipmentList="form.auxiliaryEquipments"
      :isShowDialog.sync="isShowAddTabsEquipmentDialog"
      :warehouseId="orderDetail.warehouseId"
      :cooperateDataFlag.sync="cooperateDataFlag"
      :tenantId="orderDetail.customerTenantId"
      @success="addEquipmentBack"
    />
    <!-- 信息化器材弹窗 -->
    <InEquipmentDialog ref="inEquipmentDialog" @success="addEquipmentBack"></InEquipmentDialog>
    <!-- 器材信息修订确认 -->
    <el-dialog
      title="器材信息修订确认"
      :visible.sync="revisionVisible"
      custom-class="contentSettingDialog"
      width="30%"
      :before-close="handleClose"
    >
      <span
        >由于信息化同步的机制，器材修订将对信息化内对应施工单删除，并释放已选库存器材（约1~2分钟），可在修订过程中，点击刷新同步库存信息，直到信息化库存显示正常。</span
      >
      <span slot="footer" class="dialog-footer">
        <el-button @click="handleClose">取 消</el-button>
        <el-button type="primary" @click="confirmEditfn">开始修订</el-button>
      </span>
    </el-dialog>
    <!-- 器材信息修订确认 -->
  </div>
</template>

<script>
import ApiEngineeringOrder from '@/apis/engineeringDelivery/allEngineeringOrder'
import Api from '@/apis/eventOrder'
import ApiInspection from '@/apis/inspection'
import ApiInformatization from '@/apis/informatization'
import AuEquipmentDialog from './auEquipmentDialog.vue'
import InEquipmentDialog from './inEquipmentDialog.vue'
import { auditDialogAuTableRules } from './formdes'
import ElfTable from '@/components/elfTable'
import ApiOrder from '@/apis/order'
import ApiEngineeringDelivery from '@/apis/engineeringDelivery'
import ApiEngineering from '@/apis/engineering'
import ApiRepair from '@/apis/repair'
import AddTabsEquipmentDialog from '@/views/eventOrder/order/audit/addTabsEquipmentDialog.vue'

export default {
  name: 'EquipmentList',
  props: {
    moduleConfig: {
      type: Array,
      default: () => {
        return []
      }
    },
    isShowSettledNeed: {
      type: Boolean, // 完工页面不需要选择是否收费 默认显示
      default: true
    },
    orderType: {
      //1维修  2工程|5工程项目  3巡检  4事项
      type: Number | String,
      default: ''
    }
  },
  components: { AuEquipmentDialog, InEquipmentDialog, ElfTable, AddTabsEquipmentDialog },
  data() {
    return {
      //审核窗口表单
      form: {
        projectCode: '',
        projectName: '',
        equipmentContents: [], //信息化器材列表
        auxiliaryEquipments: [], //库存器材列表
        otherSettleEquipments: [], //结算器材列表
        settledNeed: ''
      },
      auditDialogAuTableRules,
      settledNeedProjectList: [], //信息化项目列表
      remoteLoading: false,
      balanceTableRule: [
        { label: '器材名称', width: 200, prop: 'name' },
        { label: '品牌', width: 200, prop: 'brand' },
        { label: '型号', width: 200, prop: 'modelNumber' },
        { label: '数量', width: 90, prop: 'installQuantity' },
        {
          label: '来源',
          width: 90,
          prop: 'type',
          render: (val) => (val == 1 ? '信息化' : val == 2 ? '库存' : '其他结算')
        },
        { label: '备注', width: 200, prop: 'memo' }
      ],
      equipmentDetailInfo: {}, //工单完成信息
      revisionFlag: true, // 是否可修改,
      revisionVisible: false, // 修改器材弹窗
      confirmEdit: false, // 确认器材修订
      orderDetail: {}, // 订单详情
      pageLoading: false,
      /***** 2.9 ********/
      isShowAddTabsEquipmentDialog: false,
      cooperateDataFlag: false
    }
  },
  computed: {
    // 当该服务商配置了信息化器材或库存器材时，才会显示该页面
    showPage() {
      const hasEquipment = this.moduleConfig && this.moduleConfig.includes('EQUIPMENT')
      const hasInform = this.moduleConfig && this.moduleConfig.includes('INFORMATIZATION')
      return hasInform || hasEquipment
    },
    //信息化器材+库存器材+结算器材 的器材列表 （量化）
    equipmentsList() {
      const { equipmentContents, auxiliaryEquipments, otherSettleEquipments } = this.form
      equipmentContents.forEach((v, i) => {
        v.type = 1
        v.index = i
        v.name = v.equipmentName || null
      })
      auxiliaryEquipments.forEach((v, i) => {
        v.type = 2
        v.index = i
      })
      otherSettleEquipments.forEach((v, i) => {
        v.type = 3
        v.index = i
      })
      return [...equipmentContents, ...auxiliaryEquipments, ...otherSettleEquipments]
    },
    // 是否禁用同步信息化
    disabledSettledNeed() {
      const { equipmentContents } = this.form
      if (equipmentContents && !!equipmentContents.length) {
        this.form.settledNeed = '需要结算'
      }
      return equipmentContents && !!equipmentContents.length
    },
    // 工程单器材合并清单
    allEquipeList() {
      const auxiliaryEquipments = this.equipmentDetailInfo.auxiliaryEquipments || []
      const equipmentContents = this.equipmentDetailInfo.equipmentContents || []
      equipmentContents.forEach((v) => {
        v.name = v.name || v.equipmentName
        v.unit = v.measureUnit || v.unit || ''
      })
      const otherSettleEquipments = this.equipmentDetailInfo.otherSettleEquipments || []
      const list = [...equipmentContents, ...auxiliaryEquipments, ...otherSettleEquipments]
      list.forEach((v) => {
        v.installQuantity = v.installQuantity + v.unit
      })
      return list
    },
    //工单完成状态 并且选择信息化器材
    isOrderFinishedAndSettled() {
      const hasInform = this.moduleConfig && this.moduleConfig.includes('INFORMATIZATION')
      return this.orderDetail.status === 'FINISH' && hasInform && !this.revisionFlag
    },
    //工单是否完成
    finishStatus() {
      return this.orderDetail.status === 'FINISH'
    },
    // 可读状态
    readOnly() {
      return this.orderDetail.status === 'FINISH' && this.revisionFlag
    }
  },
  created() {},
  watch: {
    equipmentsList: {
      handler(newVal) {
        this.emitEquipmentChange()
      },
      deep: true
    }
  },
  methods: {
    // 出库数量变化
    handleInstallQuantityChange(row) {
      const installQuantity = Number(row.outStoreQuantity) + Number(row.virtualOutStoreQuantity)
      this.$set(row, 'installQuantity', installQuantity || 0)
    },

    // 获取工单详情
    async getOrderDetail() {
      let orderDetail = null
      try {
        this.pageLoading = true
        const orderNo = this.orderDetail.orderNo
        if (!orderNo || typeof orderNo !== 'string') {
          throw new Error('Invalid orderNo')
        }

        const orderTypeMap = {
          WX: () => ApiRepair.orderDetail({ orderNo }),
          SX: () => Api.getItemSheetDetail({ orderNo }),
          XJXM: () => ApiInspection.getInspectionDetail({ id: orderNo }),
          XJ: () => ApiInspection.getInspectOrderChildDetail({ orderNo }),
          GCXM: () => ApiEngineering.engineeringProjectDetail({ orderNo }),
          GC: () => ApiEngineeringOrder.getEngineeringDetail({ orderNo })
        }

        for (const [key, apiCall] of Object.entries(orderTypeMap)) {
          if (orderNo.includes(key)) {
            orderDetail = await apiCall()
            return this.initParams(orderDetail, true)
          }
        }
      } catch (error) {
        if (error.errMsg) {
          this.$message.error(error.errMsg)
        } else {
          this.$message.error('An unexpected error occurred')
        }
      } finally {
        this.pageLoading = false
      }
    },
    // async getOrderDetail() {
    //   let orderDetail = null
    //   try {
    //     this.pageLoading = true
    //     if (this.orderDetail.orderNo.includes('WX')) {
    //       // 维修单
    //       orderDetail = await ApiRepair.orderDetail({ orderNo: this.orderDetail.orderNo })
    //       return this.initParams(orderDetail, true)
    //     }
    //     if (this.orderDetail.orderNo.includes('SX')) {
    //       // 事项单
    //       orderDetail = await Api.getItemSheetDetail({ orderNo: this.orderDetail.orderNo })
    //       return this.initParams(orderDetail, true)
    //     }
    //     if (this.orderDetail.orderNo.includes('XJXM')) {
    //       orderDetail = await ApiInspection.getInspectionDetail({ id: this.orderDetail.orderNo })
    //       return this.initParams(orderDetail, true)
    //       // 巡检项目
    //     }
    //     if (this.orderDetail.orderNo.includes('XJ')) {
    //       // 巡检单
    //       orderDetail = await ApiInspection.getInspectOrderChildDetail({ orderNo: this.orderDetail.orderNo })
    //       return this.initParams(orderDetail, true)
    //     }
    //     if (this.orderDetail.orderNo.includes('GCXM')) {
    //       // 工程项目
    //       orderDetail = await ApiEngineering.engineeringProjectDetail({ orderNo: this.orderDetail.orderNo })
    //       return this.initParams(orderDetail, true)
    //     }
    //     if (this.orderDetail.orderNo.includes('GC')) {
    //       // 工程单
    //       orderDetail = await ApiEngineeringOrder.getEngineeringDetail({ orderNo: this.orderDetail.orderNo })
    //       return this.initParams(orderDetail, true)
    //     }
    //   } catch (error) {
    //     error.errMsg && this.$message.error(err.errMsg)
    //   } finally {
    //     this.pageLoading = false
    //   }
    // },
    // 刷新信息器材
    refreshRevision() {
      console.log('refreshRevision')
      this.getOrderDetail()
    },
    // 确定修改
    async confirmEditfn() {
      try {
        this.pageLoading = true
        this.revisionVisible = false
        this.confirmEdit = true
        this.revisionFlag = false

        await ApiInformatization.deleteInformatizationOrder({ orderNo: this.orderDetail.orderNo }) // 删除信息化器材
      } catch (error) {
        error.errMsg && this.$message.error(error.errMsg)
      } finally {
        this.pageLoading = false
      }
    },
    handleClose() {
      this.revisionVisible = false
    },
    getRevision() {
      console.log('getRevision')
      this.revisionVisible = true
    },
    ///*************** 1. 进场请求 ***************
    //1.1初始化入参（由父级获取detail时调用该方法，传参给该组件）
    initParams(orderDetail, getSettledNeedProjectPage) {
      this.orderDetail = orderDetail
      this.revisionFlag = orderDetail.syncStatus // 2.8.2--信息化器材是否可以编辑
      const {
        moduleConfig,
        equipmentContents,
        auxiliaryEquipments,
        otherSettleEquipments,
        projectCode,
        projectName,
        settledNeed,
        yidaProjectCode,
        yidaProjectName
      } = orderDetail
      this.$set(this.form, 'settledNeed', settledNeed)
      if (moduleConfig.includes('INFORMATIZATION')) {
        this.$set(this.form, 'projectCode', yidaProjectCode || projectCode)
        this.$set(this.form, 'projectName', yidaProjectName || projectName)
        getSettledNeedProjectPage ? '' : this.getSettledNeedProjectPage()
      }
      // 若存在信息化器材列表，需要带入
      if (equipmentContents && equipmentContents.length) {
        equipmentContents.forEach((v) => {
          v.unit = v.measureUnit
          v.id = v.id || v.identity
          v.memo = v.memo || ''
          v.oldInstallQuantity = v.installQuantity // 选择器材展示已录入库存
          v.outStoreQuantity = v.outStoreQuantity || 0
          v.virtualOutStoreQuantity = v.virtualOutStoreQuantity || 0
        })
        this.form.equipmentIds = equipmentContents.map((i) => i.identity)
        this.form.equipmentContents = equipmentContents
      }
      //根据库存器材列表，若有则填充
      if (auxiliaryEquipments && auxiliaryEquipments.length) {
        auxiliaryEquipments.forEach((v) => {
          v.id = v.auxiliaryEquipmentId
          v.memo = v.memo || ''
          v.outStoreQuantity = v.outStoreQuantity || 0
          v.virtualOutStoreQuantity = v.virtualOutStoreQuantity || 0
        })
        this.form.auxiliaryIds = auxiliaryEquipments.map((i) => i.auxiliaryEquipmentId)
        this.form.auxiliaryEquipments = auxiliaryEquipments
      }
      //根据其他结算器材列表，若有则填充
      if (otherSettleEquipments && otherSettleEquipments.length) {
        otherSettleEquipments.forEach((v) => {
          // v.id = v.auxiliaryEquipmentId
          v.memo = v.memo || ''
          v.outStoreQuantity = v.outStoreQuantity || 0
          v.virtualOutStoreQuantity = v.virtualOutStoreQuantity || 0
        })
        this.form.otherSettleEquipments = otherSettleEquipments
      }
      this.orderType == 5 && this.getOrderEquipmentContentInfo()
    },
    //1.1 进场请求 - 获取信息化项目分页列表
    async getSettledNeedProjectPage(projectName, pageNo) {
      try {
        pageNo = pageNo || 1
        this.remoteLoading = true
        const res = await ApiOrder.getInformatizationProjectPage({
          pageNo,
          pageSize: 100,
          projectName: projectName || ''
        })
        this.settledNeedProjectList = [...this.settledNeedProjectList, ...(res.result || [])]
        this.remoteLoading = false
        if (this.settledNeedProjectList.length < res.total) {
          this.getSettledNeedProjectPage(projectName, pageNo + 1)
        }
      } catch (err) {
        // err.errMsg && this.$message.error(err.errMsg)
        this.remoteLoading = false
        this.settledNeedProjectList = []
      }
    },
    //1.1 进场请求 - 查询各个工单的合并器材列表
    getOrderEquipmentContentInfo() {
      ApiEngineeringDelivery.orderEquipmentContentInfo({
        orderNo: this.orderDetail.orderNo,
        summaryFlag: true
      }).then((res) => {
        this.equipmentDetailInfo = res
      })
    },
    ///*************** 表单事件 ***************
    //表单事件 - 项目确认事件
    projectCodeChange(e) {
      const _arr = this.settledNeedProjectList.find((i) => i.projectCode === e)
      this.form.projectName = !!_arr ? _arr.projectName : ''
      this.form.equipmentContents = []
    },
    //表单事件 - 打开添加库存器材弹窗
    addAuEquipment(cooperateDataFlag) {
      // this.$refs.auEquipmentDialog.init(this.form.auxiliaryEquipments)
      this.isShowAddTabsEquipmentDialog = true
      this.cooperateDataFlag = cooperateDataFlag
    },
    //表单事件 - 打开添加信息化器材弹窗
    addInEquipment() {
      if (!this.form.projectCode) return this.$message.error('请先选择所属项目')
      this.$refs.inEquipmentDialog.init(this.form.equipmentContents, this.form.projectCode, this.orderNo)
    },
    //表单事件 - 增加结算器材项
    addBalance() {
      this.form.otherSettleEquipments.push({
        type: 3,
        settled: true,
        outStoreQuantity: 0,
        virtualOutStoreQuantity: 0,
        installQuantity: 0
      })
    },
    //删除器材
    deleteEquipment(row) {
      if (row.type === 1) {
        this.form.equipmentContents.splice(row.index, 1)
      } else if (row.type === 2) {
        this.form.auxiliaryEquipments.splice(row.index, 1)
      } else {
        this.form.otherSettleEquipments.splice(row.index, 1)
      }
    },
    //添加器材弹窗选择回调
    addEquipmentBack(result, type) {
      result = JSON.parse(JSON.stringify(result))
      const numArr = {}
      const memoArr = {}
      const settledArr = {}
      if (type === 'in') {
        this.form.equipmentContents.forEach((item) => {
          numArr[item.id] = item.installQuantity
          memoArr[item.id] = item.memo
          settledArr[item.id] = item.settled
        })
        // 筛选出新增的器材列表,根据新列表和旧列表长度对比，取决于哪个长就去短的里面晒
        const resIds = result.map((v) => v.id)
        const equIds = this.form.equipmentContents.map((v) => v.id)
        if (resIds.length > equIds.length) {
          const _result = result.filter((v) => !equIds.includes(v.id))
          this.form.equipmentContents = [...this.form.equipmentContents, ..._result]
        } else if ((resIds.length = equIds.length)) {
          this.form.equipmentContents = [...result]
        } else {
          this.form.equipmentContents = this.form.equipmentContents.filter((v) => resIds.includes(v.id))
        }
        // 给器材列表补数据
        this.form.equipmentContents.forEach((item, index) => {
          item.installQuantity = numArr[item.id] || item.installQuantity
          item.memo = memoArr[item.id] || item.memo
          item.settled = typeof settledArr[item.id] === 'boolean' ? settledArr[item.id] : item.settled
          item.outStoreQuantity = item.outStoreQuantity || 0
          item.virtualOutStoreQuantity = item.virtualOutStoreQuantity || 0
        })
      } else {
        this.form.auxiliaryEquipments.forEach((item) => {
          numArr[item.auxiliaryEquipmentId] = item.installQuantity
          memoArr[item.auxiliaryEquipmentId] = item.memo
          settledArr[item.auxiliaryEquipmentId] = item.settled
        })
        // 筛选出新增的器材列表,根据新列表和旧列表长度对比，取决于哪个长就去短的里面晒
        const resIds = result.map((v) => v.auxiliaryEquipmentId)
        const equIds = this.form.auxiliaryEquipments.map((v) => v.auxiliaryEquipmentId)
        // console.log(resIds)
        // console.log(equIds)
        if (resIds.length > equIds.length) {
          const _result = result.filter((v) => !equIds.includes(v.auxiliaryEquipmentId))
          this.form.auxiliaryEquipments = [...this.form.auxiliaryEquipments, ..._result]
        } else if ((resIds.length = equIds.length)) {
          this.form.auxiliaryEquipments = [...result]
        } else {
          this.form.auxiliaryEquipments = this.form.auxiliaryEquipments.filter((v) =>
            resIds.includes(v.auxiliaryEquipmentId)
          )
        }
        // 给器材列表补数据
        this.form.auxiliaryEquipments.forEach((item, index) => {
          item.installQuantity = numArr[item.id] || item.installQuantity
          item.memo = memoArr[item.id] || item.memo
          item.settled = typeof settledArr[item.id] === 'boolean' ? settledArr[item.id] : item.settled
          item.outStoreQuantity = item.outStoreQuantity || 0
          item.virtualOutStoreQuantity = item.virtualOutStoreQuantity || 0
        })
        //  排序。 item.cooperateDataFlag=true 的在后面。item.cooperateDataFlag=false的在前面
        this.form.auxiliaryEquipments.sort((a, b) => {
          if (a.cooperateDataFlag === b.cooperateDataFlag) return 0
          return a.cooperateDataFlag ? 1 : -1
        })
      }
    },
    //外层调用，处理器材信息
    handleEquipments() {
      return new Promise((resolve, reject) => {
        const params = {}
        // 如果没展示该组建 返回为空
        if (!this.showPage) {
          return resolve(params)
        }
        // 如果存在器材模块权限，则补充库存器材列表
        const hasInformatization = this.orderDetail.moduleConfig.includes('INFORMATIZATION')
        const hasEquipment = this.orderDetail.moduleConfig.includes('EQUIPMENT')
        //
        if (hasInformatization) {
          params.projectCode = this.form.projectCode
          params.projectName = this.form.projectName
          params.equipmentContents = this.form.equipmentContents

          if (params.equipmentContents && params.equipmentContents.length) {
            for (const item of params.equipmentContents) {
              if (!item.installQuantity) reject({ custom: true, msg: '信息化器材中数量暂未填写，请完善！' })
            }
          }
          // if (params.settledNeed === '需要结算' && !params.projectCode) {
          //   reject({ custom: true, msg: '若您选择同步信息化，则项目编号必填，请完善！' })
          // }

          // 录入值大于库存 提示异常
          if (!this.revisionFlag) {
            const isStockInsufficient = this.equipmentsList
              ? this.equipmentsList.some((item) => {
                  const storeQuantity = Number(item.storeQuantity) // 库存
                  const installQuantity = Number(item.installQuantity) // 再次录入值
                  // 根据项目合作数据标志或类型判断是否需要比较库存量和安装数量
                  // 当item的cooperateDataFlag为真或type为1时，进行比较；否则直接返回false
                  return item.cooperateDataFlag || item.type == 1
                    ? storeQuantity < installQuantity && !isNaN(storeQuantity) && !isNaN(installQuantity)
                    : false
                })
              : false
            if (isStockInsufficient) {
              reject({ custom: true, msg: '库存不足' })
            }
          }
        }
        if (hasEquipment) {
          params.auxiliaryEquipments = this.form.auxiliaryEquipments
          if (params.auxiliaryEquipments && params.auxiliaryEquipments.length) {
            for (const item of params.auxiliaryEquipments) {
              if (!item.installQuantity) reject({ custom: true, msg: '库存器材中数量暂未填写，请完善！' })
            }
          }
        }
        params.settledNeed = this.form.settledNeed
        if (!params.settledNeed) {
          reject({ custom: true, msg: '是否收费必填，请完善！' })
        }
        if (hasInformatization || hasEquipment) {
          params.otherSettleEquipments = this.form.otherSettleEquipments
          if (params.otherSettleEquipments && params.otherSettleEquipments.length) {
            for (const item of params.otherSettleEquipments) {
              const _bool = !item.name || !item.brand || !item.modelNumber || !item.unit || !item.installQuantity
              if (_bool) reject({ custom: true, msg: '结算器材中有尚未填写的值，请完善！' })
            }
          }
        }
        params.updateEquipmentInfo = !this.revisionFlag // 2.8.2 -修订信息化器材标识
        resolve(params)
      })
    },
    // 发送器材变化事件
    emitEquipmentChange() {
      this.$emit('equipmentChange', this.equipmentsList)
    }
  }
}
</script>
<style lang="scss" scoped>
.equipmentList {
  margin-top: 18px;
  // background: #ffffff;
  // box-shadow: 0px 2px 10px 0px rgba(12, 31, 80, 0.08);
  // border-radius: 4px;
  // padding-right: 20px;
  // padding-bottom: 10px;

  .maintainInfo--container {
    // border-left: 1px solid #e6eaef;
  }

  .info--container {
    margin-top: 25px;
  }

  .repairContainer-titleBox {
    padding: 20px 0;
    margin: 0 20px;
    padding-left: 7px;
    // border-bottom: 1px solid #E6EAEF;

    .repairContainer-title {
      // width: 72px;
      height: 25px;
      font-weight: 600;
      font-size: 18px;
      color: rgba(0, 0, 0, 0.9);
      line-height: 25px;
      text-align: left;
      font-style: normal;
      position: relative;
      display: flex;
      align-items: center;
      .revision-btn {
        margin-left: 20px;
      }

      &::after {
        position: absolute;
        top: 5px;
        left: -10px;
        content: '';
        width: 4px;
        height: 16px;
        background-color: #317dff;
      }
    }
  }

  .equipmentTableMerge {
    padding: 0 50px;
    margin-bottom: 22px;

    .labelBox {
      margin-bottom: 10px;
    }

    .equipmentTableMerge-label {
      font-size: 14px;
      font-family: PingFangSC-Regular, PingFang SC;
      font-weight: 500;
      color: #666666;
    }
  }
}
.colorRed {
  color: red;
}
</style>
