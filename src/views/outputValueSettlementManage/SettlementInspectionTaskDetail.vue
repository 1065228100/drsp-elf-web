<!--  维修工程结算详情 -->
<template>
  <div v-loading="isLoading">
    <BackToLastPage class="mb16" ref="backToLastPage" title="巡检任务结算详情" :lastPageUrl="lastPageUrl" />
    <div class="settlement-template-management-detail settlement-template-management-detail1">
      <div class="main-page mb20 top-content">
        <div class="flex-space-between">
          <div class="flex-center">
            <h3 class="mr20">任务编号：{{ orderDetail.orderNo || '--' }}</h3>
            <div class="status mr20" :style="{ '--color': getStatus(orderDetail.status, 'color') }">
              {{ getStatus(orderDetail.status) }}
            </div>

            <div class="tracking-process" @click="onClickTrackingProcess">跟踪流程</div>
          </div>
          <div class="amount">
            <el-button style="margin-right: 16px" type="primary" size="mini" @click="previewDialogVisible = true"
              >预览下载</el-button
            >
            <div>结算金额： {{ [null, undefined].includes(orderDetail.amount) ? '--' : orderDetail.amount }} 元</div>
          </div>
        </div>
        <el-divider />
        <div class="content">
          <div class="content-item">
            <div class="label">任务名称：</div>
            <div class="span4">{{ orderDetail.taskName || '--' }}</div>
          </div>
          <div class="content-item">
            <div class="label">巡检周期：</div>
            <div class="span4">{{ orderDetail.cycle || '--' }}</div>
          </div>
          <div class="content-item">
            <div class="label">任务起止日期：</div>
            <div class="span4">{{ formatTime1(orderDetail.startTime, orderDetail.endTime) }}</div>
          </div>
          <div class="content-item">
            <div class="label">巡检任务详情：</div>
            <div class="value detail" @click="onClickDetail(orderDetail.linkInfo)">查看详情</div>
          </div>
          <div class="content-item">
            <div class="label">项目名称：</div>
            <div class="span4">{{ orderDetail.maintainName || '--' }}</div>
          </div>
          <div class="content-item">
            <div class="label">合同方：</div>
            <div class="span4">{{ orderDetail.customerName || '--' }}</div>
          </div>
          <div class="content-item">
            <div class="label">所属客户商：</div>
            <div class="span4">{{ orderDetail.customerTenantName || '--' }}</div>
          </div>

          <div class="content-item">
            <div class="label">负责站点：</div>
            <div class="span4">{{ orderDetail.providerName || '--' }}</div>
          </div>
          <div class="content-item">
            <div class="label">创建时间：</div>
            <div class="value">{{ formatTime(orderDetail.orderCreateTime) }}</div>
          </div>
          <div class="content-item">
            <div class="label">完工时间：</div>
            <div class="value">{{ formatTime(orderDetail.orderFinishTime) }}</div>
          </div>
        </div>
      </div>
      <div style="height: calc(100vh - 290px)">
        <div class="main-page" v-if="isShowInitiateSettlement" style="height: 100%">
          <TableTitle title="结算详情">
            <el-button type="primary" size="small" @click="onInitiateSettlement()">发起结算</el-button>
          </TableTitle>
          <div class="no-data flex-center">暂无结算信息</div>
        </div>
        <div v-else style="padding-bottom: 20px">
          <div class="main-page mb20 haha">
            <TableTitle title="结算详情">
              <el-button v-if="isFromTable && !isEdit" type="primary" size="small" @click="onClickEdit">编辑</el-button>
            </TableTitle>

            <!-- 维保费 -->
            <MaintenanceFees
              class="mb20"
              :isLook="!isEdit"
              @delete="onDelete"
              :isShowDeleteBtn="true"
              :data.sync="maintenanceFeesData"
              :editableArr="['body', 'taxed', 'explains', 'settleUnitPrice', 'memo']"
              v-if="getIsShowModule('MAINTENANCE')"
            />
            <!-- :editableArr="['content', 'description', 'unit', 'installQuantity', 'settleUnitPrice', 'memo']" -->

            <!--  1.1信息化器材部分  -->
            <!-- <EquipmentEquipmentSection
              class="mb20"
              :isDisabled="true"
              :is-delete="true"
              :is-show-tool-tip="true"
              :no0="getNoLabel(equipmentEquipmentSectionNo)"
              v-if="getIsShowModule('PROMOTION_EQUIPMENT') && informationTechnologyEquipmentData.length"
              :data="informationTechnologyEquipmentData"
              :isLook="!isEdit"
              :editableArr="['name', 'brand', 'modelNumber', 'unit', 'installQuantity', 'settleUnitPrice', 'memo']"
              @delete="onDelete"
            /> -->
            <!--  1.2库存及其它器材信息  -->
            <!-- <InventoryOtherEquipmentInfo
              class="mb20"
              :no0="getNoLabel(equipmentEquipmentSectionNo)"
              v-if="getIsShowModule('EQUIPMENT') && isShowInventoryOtherEquipmentInfo"
              :is-show-tool-tip="true"
              :is-delete="true"
              :isShowTitle="!(getIsShowModule('PROMOTION_EQUIPMENT') && informationTechnologyEquipmentData.length)"
              :no="inventoryOtherEquipmentInfoNo"
              :data.sync="otherEquipmentData"
              :isLook="!isEdit"
              @delete="onDelete"
              :editableArr="['name', 'unit', 'installQuantity', 'settleUnitPrice', 'memo']"
            /> -->
            <!-- 合并器材部分 -->
            <AllEquipments
              :editableArr="[
                'name',
                'settleUnitPrice',
                'unit',
                'memo',
                'installQuantity',
                'expandName',
                'expandBrand',
                'expandModelNumber'
              ]"
              :data.sync="allEquipments"
              :isLook="!isEdit"
              :no0="getNoLabel(equipmentEquipmentSectionNo)"
              :installFeeType.sync="installFeeType"
            />
            <!--  二、安装调试费部分   -->
            <InstallationDebuggingFeesTable
              :isShowDeleteBtn="true"
              v-if="getIsShowModule('INSTALL_FEE')"
              :isShowAdd="true"
              class="mb20"
              :data.sync="installationDebuggingFees"
              :copyInstallationDebuggingFees="copyInstallationDebuggingFees"
              :otherEquipmentData="otherEquipmentData"
              :informationTechnologyEquipmentData="informationTechnologyEquipmentData"
              :isLook="!isEdit"
              @delete="onDelete"
              :editableArr="['memo', 'rate', 'taxed']"
              :no="getNoLabel(installationDebuggingFeesNo)"
              :installFeeType.sync="installFeeType"
            />

            <!--  三、人工费及其他部分   -->
            <!-- <LaborCostsOtherExpenses
            :isShowDeleteBtn="true"
            v-if="getIsShowModule('LABOR_COSTS')"
            :isLook="!isEdit"
            class="main-page mb20"
            :data.sync="laborCostsOtherExpensesData"
            :copyLaborCostsOtherExpensesData="copyLaborCostsOtherExpensesData"
            @delete="onDelete"
            :editableArr="['taxed', 'explains', 'settleUnitPrice', 'memo']"
            :no="getNoLabel(laborCostsOtherExpensesNo)"
          /> -->

            <!--   四、税费部分   -->
            <TaxFeeSection
              :isShowDeleteBtn="true"
              v-if="getIsShowModule('TAX')"
              ref="tax_fee_section"
              :isLook="!isEdit"
              class="mb20"
              :installationDebuggingFees="installationDebuggingFees"
              :laborCostsOtherExpensesData="laborCostsOtherExpensesData"
              :equipmentData="[...informationTechnologyEquipmentData, ...otherEquipmentData]"
              :copySubItemTaxFeeSectionData="copySubItemTaxFeeSectionData"
              :copyUnifiedTaxFeeSectionData="copyUnifiedTaxFeeSectionData"
              :subItemTaxFeeSectionData.sync="subItemTaxFeeSectionData"
              :unifiedTaxFeeSectionData.sync="unifiedTaxFeeSectionData"
              :maintenanceFeesData="maintenanceFeesData"
              @delete="onDelete"
              @changeType="onChangeType"
              :no="getNoLabel(taxFeeSectionNo)"
              :type.sync="taxType"
              :editableArr="['rate', 'memo']"
            />

            <!--   总计(元)   -->
            <BillsDataTable
              :isShowZeroRed="false"
              :isShowInputMemo="true"
              class="mb20"
              :data.sync="billsData"
              :equipmentData="getEquipments"
              :installationDebuggingFees="installationDebuggingFees"
              :laborCostsOtherExpensesData="laborCostsOtherExpensesData"
              :maintenanceFeesData="maintenanceFeesData"
              :taxFeeData="getTaxFeeData"
              :isLook="!isEdit"
            />
          </div>
          <div class="main-page mb20">
            <TableTitle title="结算说明" />
            <div class="flex">
              <div class="flex">
                <div><span style="color: red">* </span>结算说明：</div>
                <el-input
                  :disabled="!['1', '4'].includes(`${orderDetail.status}`)"
                  type="textarea"
                  style="width: 400px"
                  :rows="4"
                  placeholder="请输入说明信息"
                  v-model="memo"
                />
              </div>
            </div>
            <div class="flex" style="margin-top: 16px">
              <div class="flex">
                <div>相关附件：</div>
                <file-upload
                  @uploadHandle="uploadHandle"
                  :file-list.sync="attachmentFiles"
                  :limit="6"
                  type="default"
                  icon="el-icon-upload2"
                  :disabled="!['1', '4'].includes(`${orderDetail.status}`)"
                />
              </div>
            </div>
          </div>

          <!--    信息化相关    -->
          <div class="main-page mb20" v-if="isShowContractCode">
            <TableTitle title="信息化相关">
              <!-- &lt;!&ndash; 结算中状态显示 &ndash;&gt; -->
              <!-- <el-button
                type="primary"
                size="small"
                v-if="`${orderDetail.status}` === `1`"
                @click="clickOutSource(true)"
                >+外包结算单</el-button
              > -->
            </TableTitle>
            <!-- 信息化合同 -->
            <div class="flex-start" style="margin-bottom: 16px">
              <!-- <div>请选择合同：</div> -->
              <div style="width: 90px"><span style="color: red">* </span>项目合同：</div>
              <el-select
                style="width: 300px"
                filterable
                clearable
                size="mini"
                :disabled="!['1', '4'].includes(`${orderDetail.status}`)"
                v-model="contractCode"
                placeholder="请选择合同"
              >
                <el-option
                  v-for="item in contractList"
                  :key="item.contractCode"
                  :label="item.contractName"
                  :value="item.contractCode"
                >
                </el-option>
              </el-select>
              <span v-if="contractCode" style="margin-left: 16px">合同编号： {{ contractCode }}</span>
            </div>
            <div class="flex-start">
              <div style="width: 90px">外包结算单：</div>
              <el-input
                style="width: 300px"
                size="mini"
                readonly
                placeholder="请选择外包结算单"
                clearable
                v-model="performance.name"
                @click.native="clickOutSource(true)"
                :disabled="!['1', '4'].includes(`${orderDetail.status}`)"
              />
              <span v-if="performance.relationCode" style="margin-left: 16px"
                >结算单号： {{ performance.relationCode || '--' }}</span
              >
              <span v-if="performance.relationCode" style="margin-left: 16px"
                >外包审定金额：
                {{
                  ['', undefined, null].includes(performance.originalScore) ? '--' : Math.abs(performance.originalScore)
                }}
                元</span
              >
            </div>
          </div>
          <!--    底部按钮    -->
          <div class="footer-btn">
            <el-button size="mini" @click="onCancel">取消</el-button>
            <!--    结算中显示的按钮    -->
            <template v-if="['1', '4'].includes(`${orderDetail.status}`)">
              <!--      保存只是保存表格的相关数据   -->
              <el-button v-if="isEdit" size="mini" type="primary" @click="onSave(false)">保存草稿</el-button>
              <el-button size="mini" type="primary" @click="onSave(true)" v-hasPermission="'ConfirmAndSubmitAccounting'"
                >确定并提交核算</el-button
              >
            </template>

            <!--    待核算显示的按钮    -->
            <template v-if="`${orderDetail.status}` === '2'">
              <el-button
                size="mini"
                type="primary"
                v-hasPermission="'AccountingReturn'"
                @click="onClickAccountingReturn"
                >核算退回</el-button
              >
              <el-button size="mini" type="primary" v-hasPermission="'ThroughAccounting'" @click="onClickByAccounting"
                >通过核算</el-button
              >
            </template>

            <!--    已核算显示的按钮    -->
            <template v-if="`${orderDetail.status}` === '3'">
              <el-button size="mini" type="primary" v-hasPermission="'ReviewReturn'" @click="onClickAccountingReturn"
                >审核退回</el-button
              >
            </template>
          </div>
        </div>
      </div>
    </div>

    <TrackingProcess ref="flowInfo" :orderNo="orderDetail.stOrderNo" />
    <!-- <SettlementTemplateDialog
      :visible.sync="isShowSettlementTemplateDialog"
      width="700px"
      title="结算模板选择"
      :data="tableData"
      @confirm="onSettlementConfirm"
      :providerId="orderDetail.providerId"
    /> -->
    <!-- 添加外包弹窗 -->
    <out-source-dialog
      @setOutsourceList="setOutsourceList"
      @updateVisible="clickOutSource"
      :dialogVisible="isShowOutSourceDialogVisible"
    />
    <!-- 维修单电子工单弹窗 -->
    <repair-order-preview-detail v-if="previewVisible" :orderNo="orderDetail.orderNo" :visible.sync="previewVisible" />
    <!-- 工程项目预览 -->
    <engineering-preview-detail v-if="projectVisible" :orderNo="orderDetail.orderNo" :visible.sync="projectVisible" />
    <el-dialog
      title="预览下载"
      :fullscreen="true"
      :visible.sync="previewDialogVisible"
      width="100%"
      custom-class="preview-download-detail-dialog"
    >
      <div slot="title" class="preview-download-detail-title">
        <span class="preview-download-detail-title-text">预览下载</span>
        <el-button
          v-if="orderDetail.status == 3"
          type="primary"
          size="mini"
          style="margin-right: 30px"
          :loading="isDownloading"
          @click="downloadPreview"
          >下载
        </el-button>
      </div>
      <settle-preview-detail
        :installFeeType="installFeeType"
        :orderData="orderDetail"
        :maintenanceFeesData="maintenanceFeesData"
        :otherEquipmentData="otherEquipmentData"
        :informationTechnologyEquipmentData="informationTechnologyEquipmentData"
        :installationDebuggingFees="installationDebuggingFees"
        :copyInstallationDebuggingFees="copyInstallationDebuggingFees"
        :laborCostsOtherExpensesData="laborCostsOtherExpensesData"
        :subItemTaxFeeSectionData="subItemTaxFeeSectionData"
        :unifiedTaxFeeSectionData="unifiedTaxFeeSectionData"
        :copySubItemTaxFeeSectionData="copySubItemTaxFeeSectionData"
        :copyUnifiedTaxFeeSectionData="copyUnifiedTaxFeeSectionData"
        :billsData="billsData"
        :taxType="taxType"
        :memo="memo"
        :performance="performance"
        :contractCode="contractCode"
        :contractList="contractList"
        :moduleConfig="moduleConfig"
        :attachmentFiles="attachmentFiles"
      />
    </el-dialog>
  </div>
</template>

<script>
import AllEquipments from '@/views/settlementCenter/components/AllEquipments.vue'

import {
  getMaintenanceProjectSettlementDetail,
  initiateSettlementStatement,
  updateMaintenanceProjectSettlementDetail
} from '@/apis/settlementCenter'
import BackToLastPage from '@/components/backToLastPage/index'
import _ from 'lodash'
import { orderStatus } from './formdes'
import dayjs from 'dayjs'
import TrackingProcess from './components/TrackingProcess.vue'
import TableTitle from '../settlementCenter/components/TableTitle.vue'
import SettlementTemplateDialog from './components/SettlementTemplateDialog.vue'
// import EquipmentEquipmentSection from '../settlementCenter/components/EquipmentEquipmentSection.vue'
import MaintenanceFees from '../settlementCenter/components/MaintenanceFees.vue'
// import InventoryOtherEquipmentInfo from '../settlementCenter/components/InventoryOtherEquipmentInfo.vue'
import InstallationDebuggingFeesTable from '../settlementCenter/components/InstallationDebuggingFeesTable.vue'
import LaborCostsOtherExpenses from '../settlementCenter/components/LaborCostsOtherExpenses.vue'
import TaxFeeSection from '../settlementCenter/components/TaxFeeSection.vue'
import BillsDataTable from '../settlementCenter/components/BillsDataTable.vue'
import {
  adoptAndRefuseSettlementOrder,
  getTaxFeeSection,
  informatizationContractPageAPI
} from '../../apis/settlementCenter'
import OutSourceDialog from '../order/publicComponents/addPerformance/components/OutSourceDialog.vue'
import ApiRepair from '@/apis/repair'
import { isZero } from '@/utils/num'
import FileUpload from '@/views/inspectionOrder/inspectionProjects/component/fileUpload.vue'
// 处理删除的模块
const moduleMap = {
  MaintenanceFees: 'MAINTENANCE',
  EquipmentEquipmentSection: 'PROMOTION_EQUIPMENT',
  InstallationDebuggingFeesTable: 'INSTALL_FEE',
  // LaborCostsOtherExpenses: 'LABOR_COSTS',
  TaxFeeSection: 'TAX',
  InventoryOtherEquipmentInfo: 'EQUIPMENT'
}
import RepairOrderPreviewDetail from '@/views/OrderPreviewDetail/repairOrderPreviewDetail.vue' // 电子单预览详情
import EngineeringPreviewDetail from '@/views/OrderPreviewDetail/engineeringPreviewDetail.vue'
import SettlePreviewDetail from './components/settlePreviewDetail.vue' // 预览下载组件
import { html2pdf } from '@/utils/index.js'

export default {
  name: 'MaintenanceProjectSettlementDetail',
  data() {
    return {
      previewDialogVisible: false, // 预览下载弹框
      lodash: _,
      id: null, // 模板id 表格带过来的
      isFromTable: false, // 是否从表格详情过来的
      isEnableEdit: false, // 是否允许编辑
      status: null, // 模板状态 表格带过来的
      isShowInitiateSettlement: false, // 是否显示 发起结算按钮
      orderId: null, // 结算单id 详情获取的
      isLoading: false, // 加载loading
      orderDetail: {}, // 订单详情
      orderStatus, // 订单状态列表
      isShowTrackingProcess: false, // 是否显示流程跟踪
      isShowSettlementTemplateDialog: false, // 是否显示发起结算弹框
      tableData: [], // 发起结算弹框数据
      otherEquipmentData: [], // 1.2库存及其它器材信息
      informationTechnologyEquipmentData: [], // 1.1信息化器材部分
      maintenanceFeesData: [], // 维保费
      copyMaintenanceFeesData: [], // 维保费副本
      installationDebuggingFees: [], // 安装调试费部分
      copyInstallationDebuggingFees: [], // 安装调试费部分副本
      laborCostsOtherExpensesData: [], // 人工费及其他部分
      copyLaborCostsOtherExpensesData: [], // 人工费及其他部分副本 用于复位用
      unifiedTaxFeeSectionData: [], // 统一计税表格 税费部分
      subItemTaxFeeSectionData: [], // 分项计税 表格 税费部分
      copySubItemTaxFeeSectionData: [], // 分项计税副本 用于复位用
      copyUnifiedTaxFeeSectionData: [], // 统一计税副本 用于复位用
      billsData: [], // 总计
      equipmentEquipmentSectionNo: 2, // 设备器材部分
      installationDebuggingFeesNo: 3, // 安装调试费部分
      // laborCostsOtherExpensesNo: 3, // 人工费及其他部分的序号
      taxFeeSectionNo: 4, // 税费部分的序号
      inventoryOtherEquipmentInfoNo: '1.2',
      taxType: 2, // 默认计税方式
      performance: {}, // 信息化相关
      isShowOutSourceDialogVisible: false, // 是否显示外包结算单
      isShowInventoryOtherEquipmentInfo: true, // 是否显示1.1库存及其它器材信息
      memo: '', // 结算说明
      otherPerformanceContents: [],
      hasDeleteObj: {}, // 已经删除的模块不校验,
      previewVisible: false, // 电子单预览详情Visible,
      contractList: [],
      contractCode: '',
      moduleConfig: '',
      projectVisible: false,
      attachmentFiles: [], // 相关附件
      isDownloading: false, // 下载loading
      installFeeType: 'SCALE' // 安装调试费类型
    }
  },
  components: {
    OutSourceDialog,
    BillsDataTable,
    TaxFeeSection,
    LaborCostsOtherExpenses,
    InstallationDebuggingFeesTable,
    // InventoryOtherEquipmentInfo,
    // EquipmentEquipmentSection,
    MaintenanceFees,
    TableTitle,
    BackToLastPage,
    TrackingProcess,
    SettlementTemplateDialog,
    FileUpload, // 文件上传组件
    RepairOrderPreviewDetail, // 电子单预览详情
    EngineeringPreviewDetail, // 工程项目预览
    SettlePreviewDetail, // 预览下载组件
    AllEquipments
  },
  mounted() {
    const query = this.$route.query
    this.id = query.id
    // 如果从表格进入详情且状态为结算中
    this.isFromTable = `${query.status}` === '1'
    this.getDetail()
    // this.informatizationContractPage()
    // this.getOrderDetail()
  },
  inject: ['reload'],
  computed: {
    // 根据计税方式获取现在渲染的表格
    getTaxFeeData() {
      return this.taxType === 1 ? this.unifiedTaxFeeSectionData : this.subItemTaxFeeSectionData
    },
    lastPageUrl() {
      return this.$route.query.back || '/OutputValueSettlementManage/SettlementInspectionTasks'
    },
    isEdit() {
      // 结算中可以编辑
      return ['1', '4'].includes(`${this.orderDetail.status}`) && this.isEnableEdit
    },
    /**
     * 获取设备器材数据
     * @returns {*[]}
     */
    getEquipments() {
      return [...this.informationTechnologyEquipmentData, ...this.otherEquipmentData].filter((item) => !_.isEmpty(item))
    },
    /**
     * 获取是否显示当前模块
     * @param type
     * @returns {*}
     * PROMOTION_EQUIPMENT("信息化器材")
     * EQUIPMENT("库存及其它器材信息")
     * INSTALL_FEE("安装调试费")
     * LABOR_COSTS("人工费及其他部分")
     * TAX("税费部分")
     */
    getIsShowModule() {
      return (type) => {
        return (_.get(this.orderDetail, 'contentModules') || []).includes(type)
      }
    },
    // 是否展示合同编号
    isShowContractCode() {
      return this.moduleConfig.includes('INFO_SETTLE') && this.orderDetail.projectCode
    },
    allEquipments: {
      get() {
        return [...this.informationTechnologyEquipmentData, ...this.otherEquipmentData]
      },
      set(value) {
        this.informationTechnologyEquipmentData = value.filter((item) => item.type == '1')
        this.otherEquipmentData = value.filter((item) => item.type != '1')
      }
    }
  },
  methods: {
    // 获取合同list
    async informatizationContractPage(pageNo) {
      if (!this.isShowContractCode) {
        return
      } // 没有配置合同信息不请求
      try {
        pageNo = pageNo || 1
        const res = await informatizationContractPageAPI({
          pageNo,
          pageSize: 100,
          projectCode: this.orderDetail.projectCode
        })
        this.contractList = [...this.contractList, ...(res.result || [])]
        if (this.contractList.length < res.total) {
          this.informatizationContractPage(pageNo + 1)
        }
      } catch (err) {
        this.contractList = []
      }
    },
    /**
     * 找出 values 中未匹配的 moduleMap key
     * @param {Array} values - 要匹配的值数组
     * @param {Object} map - 包含 key-value 的对象
     * @returns {Array} - 未匹配的 key 数组
     */
    findMissingKeys(values, map) {
      // 获取 map 中所有的 entries [key, value]
      const entries = Object.entries(map)

      // 找到未匹配的 key
      return entries
        .filter(([_, value]) => !values.includes(value)) // 筛选出 value 不在 values 中的 entry
        .map(([key]) => key) // 提取对应的 key
    },
    /**
     * 点击编辑按钮
     */
    onClickEdit() {
      this.isEnableEdit = true
    },
    /**
     * 获取详情
     * @returns {Promise<void>}
     */
    async getDetail() {
      try {
        this.isLoading = true
        const res = await getMaintenanceProjectSettlementDetail(this.id)
        console.log('getDetail-res', res)
        this.orderId = _.get(res, 'order.id')
        this.orderDetail = _.get(res, 'order') || {}
        this.memo = this.orderDetail.memo
        this.status = `${this.orderDetail.status}`
        this.isShowInitiateSettlement = this.status === '0'
        this.contractCode = this.orderDetail.contractCode // 合同编号
        let attachmentFiles = (this.orderDetail.attachmentFiles || []).map((item) => {
          return {
            ...item,
            name: item.fileName
          }
        })
        this.attachmentFiles = attachmentFiles // 附件列表
        // 直接点击待结算状态变更到结算中时候 变为true
        if (!this.isFromTable) {
          this.onClickEdit()
        }
        this.tableData = [
          {
            customerTenantName: this.orderDetail.customerTenantName,
            customerId: this.orderDetail.customerId
          }
        ]

        const data = res || {}
        this.moduleConfig = data.moduleConfig || [] // 模块配置
        // 未结算不用处理
        if (this.status == '0') {
          this.isLoading = false
          return
        }
        // 1:信息化器材 2:辅助器材 3:其他结算器材
        this.otherEquipmentData = (data.equipments || []).filter((item) => ['3', '2'].includes(`${item.type}`))
        this.informationTechnologyEquipmentData = (data.equipments || []).filter((item) => `${item.type}` === '1')
        if (!this.informationTechnologyEquipmentData.length && this.status != '0') {
          // 如果 1.1信息化器材部分 为空那么 1.2库存及其它器材信息 变为1.1
          this.inventoryOtherEquipmentInfoNo = '1.1'
          // 手动设置已删除
          this.hasDeleteObj['EquipmentEquipmentSection'] = 1
        }
        // 维保费
        this.maintenanceFeesData = data.maintenanceFees || []
        this.copyMaintenanceFeesData = _.cloneDeep(this.maintenanceFeesData)
        // 安装调试费用
        this.installationDebuggingFees = data.installFees || []
        // 用于复位
        this.copyInstallationDebuggingFees = _.cloneDeep(this.installationDebuggingFees)

        console.log('this.installationDebuggingFees', this.installationDebuggingFees)

        // 人工费及其他
        // this.laborCostsOtherExpensesData = data.laborCosts || []
        // this.copyLaborCostsOtherExpensesData = _.cloneDeep(this.laborCostsOtherExpensesData)

        // 四、税费部分
        const taxFeeSectionData = data.taxs || []
        // 统一计税
        this.unifiedTaxFeeSectionData = taxFeeSectionData.filter((item) => `${item.taxType}` === '1')
        this.copyUnifiedTaxFeeSectionData = _.cloneDeep(this.unifiedTaxFeeSectionData)
        // 分项计税
        this.subItemTaxFeeSectionData = taxFeeSectionData.filter((item) => `${item.taxType}` === '2')
        this.copySubItemTaxFeeSectionData = _.cloneDeep(this.subItemTaxFeeSectionData)
        // 信息化相关
        this.performance = {
          name: (this.orderDetail.performance && this.orderDetail.performance.name) || '',
          relationCode: (this.orderDetail.performance && this.orderDetail.performance.relationCode) || '',
          originalScore: (this.orderDetail.performance && this.orderDetail.performance.originalScore) || ''
        }

        this.taxType = data.taxType
        this.installFeeType = data.installFeeType || 'SCALE'
        await this.getTaxFeeSectionTableData()
        // 总计数据
        this.billsData = data.bills || []
        // 此步是为了排序号
        const hasDelete = this.findMissingKeys(this.orderDetail.contentModules, moduleMap)
        hasDelete.forEach((key) => {
          if (key === 'EquipmentEquipmentSection' && !hasDelete.includes('InventoryOtherEquipmentInfo')) {
            return
          }
          this.onDelete(key)
        })
        this.informatizationContractPage()
        this.isLoading = false
      } catch (e) {
        console.log('getDetail-e', e)
        e.errMsg && this.$message.error(e.errMsg)
        this.isLoading = false
      }
    },
    /**
     * 获取税费部分表格数据
     */
    async getTaxFeeSectionTableData() {
      const taxType = `${this.taxType}` === '2' ? 1 : 2
      const res = await getTaxFeeSection({ taxType })
      // 这里逻辑注意一下：后台只会返回 某一种计税方式的数据 另一种需要根据后台来获取
      if (`${this.taxType}` === '1') {
        this.subItemTaxFeeSectionData = res.map((item) => {
          item.totalPrice = 0
          return {
            ...item
          }
        })
      } else {
        this.unifiedTaxFeeSectionData = res.map((item) => {
          item.totalPrice = 0
          return {
            ...item
          }
        })
      }
    },
    /**
     * 点击流程跟踪
     */
    onClickTrackingProcess() {
      this.$refs.flowInfo.initData()
      this.isShowTrackingProcess = true
    },
    preUrl() {
      const preUrlMap = {
        development: 'http://localhost:8783',
        testing: 'https://tdrsp-elf.imyxg.com',
        production: 'https://drsp-elf.imyxg.com'
      }
      const nodeEnv = process.env.NODE_ENV
      return preUrlMap[nodeEnv]
    },
    /**
     * 点击跳转详情
     */
    onClickDetail(url) {
      const query = {
        token: this.$store.state.user.token,
        orgId: this.$store.state.user.orgNumId,
        tenantId: this.$store.state.user.tenantId
      }
      let queryList = []
      for (const key in query) {
        queryList.push(`${key}=${query[key]}`)
      }
      const queryStr = queryList.join('&')
      const src = `${this.preUrl()}/middlePage?${queryStr}&${url}`
      window.open(src, '_blank')
    },
    /**
     * 点击查看凭证
     */
    onClickVoucher() {
      if ((_.get(this.orderDetail, 'orderNo') || '').includes('WX')) {
        this.previewVisible = true
      } else {
        this.projectVisible = true
      }
      // const query = {
      //   token: this.$store.state.user.token,
      //   orgId: this.$store.state.user.orgNumId,
      //   tenantId: this.$store.state.user.tenantId
      // }
      // let queryList = []
      // for (const key in query) {
      //   queryList.push(`${key}=${query[key]}`)
      // }
      // const queryStr = queryList.join('&')
      // const src = `${this.preUrl()}/middlePage?${queryStr}&${row.shareLinkInfo}`
      // window.open(src, '_blank')
    },
    /**
     * 发起结算
     */
    async onInitiateSettlement() {
      // this.isShowSettlementTemplateDialog = true
      this.onSettlementConfirm(true)
    },
    /**
     * 获取状态
     */
    getStatus(status, field = 'text') {
      const result = this.orderStatus.find((item) => `${item.value}` === `${status}`)
      if (!result) {
        return '--'
      }
      return result[field]
    },
    /**
     * 格式化世界
     * @param time
     * @returns {string}
     */
    formatTime(time) {
      if (!time) {
        return '--'
      }
      return dayjs(time * 1).format('YYYY-MM-DD HH:mm')
    },
    formatTime1(startTime, endTime) {
      let startTimeStr = '--'
      let endTimeStr = '--'
      if (startTime) {
        startTimeStr = dayjs(startTime * 1).format('YYYY-MM-DD')
      }
      if (endTime) {
        endTimeStr = dayjs(endTime * 1).format('YYYY-MM-DD')
      }
      return `${startTimeStr} 至 ${endTimeStr}`
    },
    /**
     * 点击结算确定按钮
     */
    async onSettlementConfirm(isNoTemplate) {
      const params = this.tableData.map((itemX) => {
        return {
          stOrderId: this.orderId, // 表格id
          stTemplateId: isNoTemplate ? '' : itemX.stTemplateId // 选择模板的id
        }
      })
      try {
        await initiateSettlementStatement(params)
        this.$message.success('成功发起结算！')
        await this.getDetail()
      } catch (e) {
        e.errMsg && this.$message.error(e.errMsg)
      }
    },
    /**
     * 删除哪个模块
     * @param type
     */
    onDelete(type) {
      this.hasDeleteObj[type] = 1
      // 如果删除了 维保费
      if (type === 'MaintenanceFees') {
        this.equipmentEquipmentSectionNo--
        this.installationDebuggingFeesNo--
        this.laborCostsOtherExpensesNo--
        this.taxFeeSectionNo--
      }
      // 如果删除了 安装调试费部分
      if (type === 'InstallationDebuggingFeesTable') {
        this.laborCostsOtherExpensesNo--
        this.taxFeeSectionNo--
        this.billsData = this.billsData.filter((item) => item.feeType !== 'installation')
        // 删除税费部分中的 安装调试
        this.subItemTaxFeeSectionData = this.subItemTaxFeeSectionData.filter((item) => item.type !== 4)
      }
      // else if (type === 'LaborCostsOtherExpenses') {
      //   // 如果删除了 人工费及其他部分
      //   this.taxFeeSectionNo--
      //   this.billsData = this.billsData.filter((item) => item.feeType !== 'labor_cost')
      //   // 删除税费部分中的 人工费, 设计费
      //   this.subItemTaxFeeSectionData = this.subItemTaxFeeSectionData.filter((item) => ![1, 2].includes(item.type))
      // }
      else if (type === 'EquipmentEquipmentSection') {
        // 删除了设备器材部分
        this.installationDebuggingFeesNo--
        this.laborCostsOtherExpensesNo--
        this.taxFeeSectionNo--
        // 特殊处理第一部分 将数据删除 隐藏模块
        this.otherEquipmentData = []
        this.informationTechnologyEquipmentData = []
        this.isDeleteNoOnePointTwo = true
        this.billsData = this.billsData.filter((item) => item.feeType !== 'equipment')
        this.isShowInventoryOtherEquipmentInfo = false
        // 代表连着删除1.2了
        this.hasDeleteObj['InventoryOtherEquipmentInfo'] = 1
        // 删除税费部分中的 设备器材费-税费
        this.subItemTaxFeeSectionData = this.subItemTaxFeeSectionData.filter((item) => ![3].includes(item.type))
      } else if (type === 'TaxFeeSection') {
        // 删除税费部分
        this.billsData = this.billsData.filter((item) => item.feeType !== 'tax')
      } else if (type === 'InventoryOtherEquipmentInfo') {
      }
    },
    /**
     * 获取一二三大写
     */
    getNoLabel(type) {
      const map = {
        1: '一',
        2: '二',
        3: '三',
        4: '四'
      }
      return map[type]
    },
    /**
     * 修改模块四、税费部分 * 请选择计税方式：
     */
    onChangeType(value) {
      this.taxType = value
    },
    /**
     * 点击外部结算单
     * @param visible
     */
    clickOutSource(visible) {
      this.isShowOutSourceDialogVisible = visible
      console.log('clickOutSource', visible)
    },
    // 获取工程项目详情
    async getOrderDetail() {
      try {
        this.pageLoading = true
        const res = await ApiRepair.orderDetail({ orderNo: this.orderDetail.orderNo })
        this.pageLoading = false
        const { performance } = res
        if (!performance) {
          return false
        }
        // 外包
        this.otherPerformanceContents = performance.otherPerformanceContents.length
          ? performance.otherPerformanceContents
          : []
      } catch (err) {
        this.$log.error(err)
        this.pageLoading = false
        err.errMsg && this.$message.error(err.errMsg)
      }
    },
    setOutsourceList(list) {
      if (!list || list.length === 0) {
        return
      }
      // 获取第一个结算单数据
      const selectedItem = list[0]

      // 设置结算单信息
      this.performance = this.$copyDeep(selectedItem)

      // 保存原始结算单列表
      this.otherPerformanceContents = list
    },
    /**
     * 点击取消
     */
    onCancel() {
      if (this.lastPageUrl) {
        this.$router.replace(this.lastPageUrl)
      } else {
        this.$router.go(-1)
      }
    },
    /**
     * 获取是否删除
     * @param field
     * @returns {boolean}
     */
    getHasDelete(field) {
      return this.hasDeleteObj.hasOwnProperty(field)
    },
    /**
     * 点击保存
     */
    async onSave(isSubmit) {
      // 校验信息化器材部分
      // 【器材名称】name，【数量】installQuantity 【单价】settleUnitPrice，
      // 【合价】totalPrice，【是否结算】settled，【是否计税】
      if (this.getEquipments) {
        const baseFields = [
          'name',
          'installQuantity',
          'settleUnitPrice',
          'totalPrice',
          'settled',
          'taxed',
          'expandName',
          'expandBrand',
          'expandModelNumber'
        ]

        const fields = this.installFeeType !== 'FIX' ? [...baseFields] : [...baseFields, 'fixedInstallFee']
        const isValidateEquipments = this.validateFields(
          this.getEquipments,
          fields,
          {
            name: '器材名称',
            installQuantity: '数量',
            settleUnitPrice: '单价',
            totalPrice: '合价',
            settled: '是否结算',
            taxed: '是否计税',
            fixedInstallFee: '定额安装费',
            expandName: '扩展名称',
            expandBrand: '扩展品牌',
            expandModelNumber: '扩展型号'
          },
          '设备器材部分'
        )
        if (!isValidateEquipments) {
          return
        }
        // 校验设备器材部分 如果有金额为0，备注说明必填
        const isMemo = this.validateMemo(this.getEquipments, 'totalPrice', '设备器材部分')
        if (!isMemo) {
          return
        }
      }

      // 校验安装调试费用
      if (this.installationDebuggingFees.length) {
        const isInstallationDebuggingFees = this.validateFields(
          this.installationDebuggingFees,
          this.installFeeType !== 'FIX' ? ['rate', 'totalPrice', 'taxed'] : ['totalPrice', 'taxed'],
          {
            rate: '费率',
            totalPrice: '合价',
            taxed: '是否计税'
          },
          '安装调试费部分'
        )
        if (!isInstallationDebuggingFees) {
          return
        }
      }

      // console.log(
      //   this.hasDeleteObj.hasOwnProperty('LaborCostsOtherExpenses'),
      //   'this.hasDeleteObj.hasOwnProperty(field)'
      // )
      // if (!this.getHasDelete('LaborCostsOtherExpenses')) {
      //   // 校验人工费及其他部分
      //   const isTaxFeeDataData = this.validateFields(
      //     this.laborCostsOtherExpensesData,
      //     ['body', 'explains', 'installQuantity', 'settleUnitPrice', 'totalPrice', 'taxed'],
      //     {
      //       body: '内容',
      //       explains: '说明',
      //       installQuantity: '数量',
      //       settleUnitPrice: '单价（元）',
      //       totalPrice: '合价（元）',
      //       taxed: '计税'
      //     },
      //     '人工费及其他部分'
      //   )
      //   if (!isTaxFeeDataData) {
      //     return
      //   }
      // }

      // 校验四、税费部分
      if (this.getTaxFeeData.length) {
        const isLaborCostsOtherExpensesData = this.validateFields(
          this.getTaxFeeData,
          ['body', 'rate', 'totalPrice'],
          {
            body: '内容',
            rate: '税率',
            totalPrice: '合价（元）'
          },
          '税费部分'
        )
        if (!isLaborCostsOtherExpensesData) {
          return
        }
      }
      if (this.memo === '') {
        this.$message.error('结算说明不能为空！')
        return
      }
      if (this.isShowContractCode && !this.contractCode) {
        this.$message.error('合同编号不能为空！')
        return
      }

      const contentModules = []
      for (let key in moduleMap) {
        if (!this.hasDeleteObj.hasOwnProperty(key)) {
          contentModules.push(moduleMap[key])
        }
      }
      // 校验总计(元)备注说明
      const params = {
        taxType: this.taxType,
        installFeeType: this.installFeeType, // 安装调试费类型
        submit: isSubmit,
        orderId: this.orderId,
        bills: this.billsData,
        maintenanceFees: this.getHasDelete('MaintenanceFees') ? null : this.maintenanceFeesData, // 维保费
        equipments:
          this.getHasDelete('InventoryOtherEquipmentInfo') && this.getHasDelete('EquipmentEquipmentSection')
            ? null
            : this.getEquipments,
        installFees: this.getHasDelete('InstallationDebuggingFeesTable') ? null : this.installationDebuggingFees,
        taxs: this.getHasDelete('TaxFeeSection') ? null : this.getTaxFeeData,
        laborCosts: this.getHasDelete('LaborCostsOtherExpenses') ? null : this.laborCostsOtherExpensesData,
        memo: this.memo, // 结算说明
        contentModules, // 未删除的模块
        contractCode: this.contractCode,
        performanceCode: this.performance.relationCode, // 外包结算单号
        attachmentFiles: this.attachmentFiles // 附件列表
      }
      this.isLoading = true
      console.log('params', params)
      await updateMaintenanceProjectSettlementDetail(params)
      const message = isSubmit ? '提交核算成功！' : '保存草稿成功！'
      this.isLoading = false
      this.$message.success(message)
      this.onCancel()
    },
    /**
     * 校验对象数组中指定字段是否为空
     * @param {Array<Object>} data - 待校验的对象数组
     * @param {Array<String>} fields - 需要校验的字段数组
     * @param map 映射对象
     * @param title
     * @returns {Boolean} - 校验结果，若有字段为空则返回 false 并提示，否则返回 true
     */
    validateFields(data, fields, map, title = '') {
      if (!data.length) {
        this.$message.error(`${title}不能为空`)
        return false
      }
      for (let i = 0; i < data.length; i++) {
        const item = data[i]
        for (const field of fields) {
          if (!item[field] && item[field] !== 0) {
            // 允许 0 作为有效值
            this.$message.error(`${title}【${map[field]}】不能为空`)
            return false
          }
        }
      }
      return true
    },
    /**
     * 校验总价 备注说明
     */
    validateMemo(data, validateField, title) {
      if (!data.length) {
        this.$message.error(`${title}不能为空`)
        return false
      }
      for (let i = 0; i < data.length; i++) {
        const item = data[i]
        for (const field in item) {
          if (field === validateField) {
            if (isZero(item[field]) && !item.memo) {
              // 允许 0 作为有效值
              this.$message.error(`${title}合价(元)金额为0时备注说明不能为空！`)
              return false
            }
          }
        }
      }
      return true
    },
    /**
     * 点击通过核算
     */
    async onClickByAccounting() {
      const title = '通过意见'
      this.$esPrompt({
        content: `确定当前结算单已审核通过？`,
        title: '提示',
        inputName: '',
        maxlength: 120,
        labelWidth: '0px',
        inputType: 'textarea',
        placeholder: `请输入${title}`,
        isShowCustomizeTitle: true
      })
        .then(async (memo) => {
          this.isLoading = true
          const params = {
            approved: true,
            memo,
            orderId: this.orderId
          }
          console.log(params)
          await adoptAndRefuseSettlementOrder(params)
          this.isLoading = false
          this.$message.success('核算通过成功！')
          this.onCancel()
        })
        .catch((error) => {
          error.errMsg && this.$message.error(error.errMsg)
          this.isLoading = false
        })
    },
    /**
     * 点击核算退回
     */
    async onClickAccountingReturn() {
      const title = '退回'
      await this.$esPrompt({
        content: `确定退回当前结算单？`,
        title: '提示',
        inputName: '',
        rules: { value: [{ required: true, message: `${title}原因不能为空`, trigger: 'blur' }] },
        maxlength: 120,
        labelWidth: '0px',
        inputType: 'textarea',
        placeholder: `请输入${title}原因`,
        isShowCustomizeTitle: true
      })
        .then(async (memo) => {
          try {
            const params = {
              approved: false,
              memo,
              orderId: this.orderId
            }
            await adoptAndRefuseSettlementOrder(params)
            this.$message.success('核算退回成功！')
            this.onCancel()
          } catch (error) {
            error.errMsg && this.$message.error(error.errMsg || '服务暂时不可用，请稍后再试')
          }
        })
        .catch((e) => {
          console.log(e)
        })
    },
    // 文件上传状态
    uploadHandle(isUpload) {
      this.isLoading = isUpload
    },
    downloadPreview() {
      if (!this.orderDetail.pdfUrl) {
        this.$message.warning('暂未生成结算单，无法下载')
        return
      }
      window.open(this.orderDetail.pdfUrl, '_blank')

      // console.log('downloadPreview1')
      // this.$message.info('正在生成PDF，请稍候...')
      // this.isDownloading = true
      // console.log('downloadPreview2')
      // // 获取要转换的DOM元素
      // const element = document.querySelector('.preview-download-detail-dialog .el-dialog__body')
      // // console.log(element, html2pdf)
      // // 使用封装好的html2pdf方法
      // setTimeout(() => {
      //   html2pdf(element, {
      //     fileName: `结算单_${this.orderDetail.orderNo || '未知'}.pdf`,
      //     onError: (error) => {
      //       console.error('生成PDF出错:', error)
      //     }
      //   })
      //     .then((pdf) => {
      //       this.$message.success('PDF生成成功，请下载查看！')
      //     })
      //     .catch((error) => {
      //       this.$message.error('PDF生成失败，请稍后再试！')
      //     })
      //     .finally(() => {
      //       this.isDownloading = false
      //     })
      // }, 100)
    }
  }
}
</script>

<style scoped lang="scss">
.settlement-template-management-detail {
  padding: 0 20px 20px;
  height: calc(100vh - 140px);
  overflow-y: auto;
  .amount {
    display: flex;
    align-items: center;
    font-size: 16px;
    font-weight: 600;
    color: #fd7218;
  }
  .tracking-process {
    cursor: pointer;
    color: #2195fc;
  }
  .status {
    background-color: var(--color);
    color: #fff;
    width: max-content;
    border-radius: 4px;
    padding: 4px 8px;
    font-size: 12px;
    font-family: PingFangSC-Regular;
  }
  .content {
    display: flex;
    flex-wrap: wrap;
    width: 100%;

    .content-item {
      display: flex;
      align-items: center;
      width: 33.33%;
      min-height: 40px;
      padding: 8px 0;

      .label {
        width: 120px;
        text-align: right;
        flex-shrink: 0;
      }

      .span4 {
        flex: 1;
        padding-left: 8px;
      }

      .value {
        padding-left: 8px;

        &.detail {
          color: #3079e5;
          cursor: pointer;
        }
      }
    }
  }
  .label {
    text-align: right;
  }
  .no-data {
    height: 100%;
  }
  .top-content {
    border: 1px solid #e5e5e5;
  }
}
</style>
<style>
.preview-download-detail-dialog .el-dialog__header {
  border-bottom: 1px solid #e5e5e5;
  border-top: 1px solid #e5e5e5;
}
.preview-download-detail-dialog .el-dialog__body {
  padding-top: 16px;
}
.preview-download-detail-dialog .el-dialog__title {
  font-weight: bold;
}
/* 添加的样式 */
.preview-download-detail-dialog .el-dialog__headerbtn {
  top: 22px; /* 调整关闭按钮位置，与下载按钮对齐 */
}
.preview-download-detail-dialog span[slot='title'] {
  display: flex;
  align-items: center;
}
.preview-download-detail-dialog .preview-download-detail-title {
  width: 100%;
  display: flex;
  justify-content: space-between;
}
.preview-download-detail-dialog .preview-download-detail-title-text {
  font-weight: bold;
  font-size: 18px;
}
</style>
