<!-- 结算模板详情 -->
<template>
  <div>
    <BackToLastPage class="mb16" ref="backToLastPage" title="结算模板详情" :lastPageUrl="lastPageUrl" />
    <div class="settlement-template-management-detail" v-loading="isLoading">
      <!--  结算模板基本信息  -->
      <BaseInfo
        class="main-page mb20"
        :data="baseInfoData"
        :id="id"
        @confirm="getDetail"
        :providerList="providerList"
      />
      <!--  结算规则详情  -->
      <template v-if="!isDeleteNoOnePointTwo">
        <!--  1.1信息化器材部分  -->
        <!-- <SettlementDetailRule
          class="main-page"
          :data.sync="informationTechnologyEquipmentData"
          :isLook.sync="isEdit"
          @delete="onDelete"
        /> -->
        <div class="main-page mb20">
          <!-- <TableTitle
            v-if="!informationTechnologyEquipmentData.length"
            title="结算规则详情"
            @click="isEdit = false"
            :is-show-btn="isEdit"
          /> -->
          <!--  1.2库存及其它器材信息  -->
          <!-- <InventoryOtherEquipmentInfo
            :editableArr="['name', 'settleUnitPrice']"
            :data.sync="otherEquipmentData"
            :isLook.sync="isEdit"
            :isShowZeroRed="false"
            :is-show-title="false"
            :no="inventoryOtherEquipmentInfoNo"
            @delete="onDelete"
          /> -->
          <!-- 合并器材部分 -->
          <AllEquipments
            :disabledInformationEdit="false"
            :isTemplate="true"
            :editableArr="['name', 'settleUnitPrice', 'expandName', 'expandBrand', 'expandModelNumber', 'unit']"
            :data.sync="allEquipments"
            :isLook.sync="isEdit"
            :isShowZeroRed="false"
            :is-show-title="true"
            :no="inventoryOtherEquipmentInfoNo"
            @delete="onDelete"
            :installFeeType.sync="installFeeType"
          />
        </div>
      </template>
      <!--  二、安装调试费部分   -->
      <InstallationDebuggingFeesTable
        :isTemplate="true"
        :installFeeType="installFeeType"
        class="main-page mb20"
        :isShowReset="true"
        :data.sync="installationDebuggingFees"
        :copyInstallationDebuggingFees="copyInstallationDebuggingFees"
        :otherEquipmentData="otherEquipmentData"
        :informationTechnologyEquipmentData="informationTechnologyEquipmentData"
        :isLook="isEdit"
        @delete="onDelete"
        :editableArr="['rate', 'taxed']"
        :no="getNoLabel(installationDebuggingFeesNo)"
      />
      <!--  三、人工费及其他部分   -->
      <LaborCostsOtherExpenses
        :isTemplate="true"
        :isLook="isEdit"
        :isShowReset="true"
        class="main-page mb20"
        :data.sync="laborCostsOtherExpensesData"
        :copyLaborCostsOtherExpensesData="copyLaborCostsOtherExpensesData"
        @delete="onDelete"
        :editableArr="['taxed', 'explains', 'settleUnitPrice']"
        :no="getNoLabel(laborCostsOtherExpensesNo)"
      />

      <!--   四、税费部分   -->
      <TaxFeeSection
        :isTemplate="true"
        ref="tax_fee_section"
        :isLook="isEdit"
        :isShowReset="true"
        class="main-page"
        :installationDebuggingFees="installationDebuggingFees"
        :laborCostsOtherExpensesData="laborCostsOtherExpensesData"
        :equipmentData="[...informationTechnologyEquipmentData, ...otherEquipmentData]"
        :copySubItemTaxFeeSectionData="copySubItemTaxFeeSectionData"
        :copyUnifiedTaxFeeSectionData="copyUnifiedTaxFeeSectionData"
        :subItemTaxFeeSectionData.sync="subItemTaxFeeSectionData"
        :unifiedTaxFeeSectionData.sync="unifiedTaxFeeSectionData"
        @delete="onDelete"
        @changeType="onChangeType"
        :no="getNoLabel(taxFeeSectionNo)"
        :type.sync="taxType"
        :editableArr="['rate']"
      />

      <!--   总计(元)   -->
      <BillsDataTable
        :isTemplate="true"
        class="main-page"
        :data.sync="billsData"
        :equipmentData="[...informationTechnologyEquipmentData, ...otherEquipmentData]"
        :installationDebuggingFees="installationDebuggingFees"
        :laborCostsOtherExpensesData="laborCostsOtherExpensesData"
        :taxFeeData="getTaxFeeData"
        :isLook="isEdit"
        :isShowZeroRed="false"
      />

      <div class="mt20 mb20" v-if="!isEdit">
        <el-button type="primary" size="small" @click="onConfirm">保存</el-button>
        <el-button size="small" @click="onCancel">取消</el-button>
      </div>
    </div>
  </div>
</template>

<script>
import BaseInfo from './components/BaseInfo.vue'
import BackToLastPage from '@/components/backToLastPage/index'
import ApiInspection from '@/apis/inspection'
import SettlementDetailRule from './components/SettlementDetailRule.vue'
import InventoryOtherEquipmentInfo from './components/InventoryOtherEquipmentInfo.vue'
import InstallationDebuggingFeesTable from './components/InstallationDebuggingFeesTable.vue'
import LaborCostsOtherExpenses from './components/LaborCostsOtherExpenses.vue'
import TaxFeeSection from './components/TaxFeeSection.vue'
import { getSettlementTemplateDetail } from '@/apis/settlementCenter'
import BillsDataTable from './components/BillsDataTable.vue'
import _ from 'lodash'
import { initTemplate, updateTemplateDetail } from '@/apis/settlementCenter'
import { getTaxFeeSection } from '../../apis/settlementCenter'
import EquipmentEquipmentSection from './components/EquipmentEquipmentSection.vue'
import TableTitle from './components/TableTitle.vue'
import AllEquipments from '@/views/settlementCenter/components/AllEquipments.vue'
export default {
  name: 'SettlementTemplateManagementDetail',
  components: {
    TableTitle,
    EquipmentEquipmentSection,
    SettlementDetailRule,
    BaseInfo,
    BackToLastPage,
    InventoryOtherEquipmentInfo,
    InstallationDebuggingFeesTable,
    LaborCostsOtherExpenses,
    TaxFeeSection,
    BillsDataTable,
    AllEquipments
  },
  inject: ['reload'],
  data() {
    return {
      baseInfoData: {}, // 基本信息数据
      otherEquipmentData: [], // 1.2库存及其它器材信息
      informationTechnologyEquipmentData: [], // 1.1信息化器材部分
      installationDebuggingFees: [], // 安装调试费部分
      copyInstallationDebuggingFees: [], // 安装调试费部分副本
      laborCostsOtherExpensesData: [], // 人工费及其他部分
      copyLaborCostsOtherExpensesData: [], // 人工费及其他部分副本 用于复位用
      unifiedTaxFeeSectionData: [], // 统一计税表格 税费部分
      subItemTaxFeeSectionData: [], // 分项计税 表格 税费部分
      copySubItemTaxFeeSectionData: [], // 分项计税副本 用于复位用
      copyUnifiedTaxFeeSectionData: [], // 统一计税副本 用于复位用
      billsData: [], // 总计
      id: '', // 当前详情的id
      providerList: [], // 客户商下拉列表
      isEdit: true, // 是否是编辑状态
      installationDebuggingFeesNo: 2, // 安装调试费部分
      laborCostsOtherExpensesNo: 3, // 人工费及其他部分的序号
      taxFeeSectionNo: 4, // 税费部分的序号
      isDeleteNoOnePointTwo: false, // 是否不显示第一模块（设备器材部分）
      taxType: 2, // 默认计税方式
      isLoading: false, // 加载loading
      isInit: false, // 是否初始化
      hasDeleteObj: {}, // 已经删除的模块不校验
      inventoryOtherEquipmentInfoNo: '1.2',
      installFeeType: 'SCALE' // 安装调试费类型
    }
  },
  computed: {
    // 根据计税方式获取现在渲染的表格
    getTaxFeeData() {
      return this.taxType === 1 ? this.unifiedTaxFeeSectionData : this.subItemTaxFeeSectionData
    },
    lastPageUrl() {
      return this.$route.query.back || '/SettlementTemplateManagement'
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
  async mounted() {
    const query = this.$route.query
    this.id = query.id
    await this.getDetail()
    await this.getCustomerServiceProviderList()
  },
  methods: {
    /**
     * 获取客户商列表
     * @returns {Promise<void>}
     */
    async getCustomerServiceProviderList() {
      try {
        const { result } = await ApiInspection.getCustomerServiceProviderList({})
        this.providerList = result || []
      } catch (error) {
        this.$message.error(error.errMsg)
      }
    },
    /**
     * 初始化模板
     */
    async initTemplate() {
      await initTemplate(this.id)
      await this.getDetail()
    },
    async getDetail() {
      try {
        this.isLoading = true
        const res = await getSettlementTemplateDetail(this.id)
        const data = res || {}
        this.baseInfoData = data.template || {} // 基本信息数据
        // 1:信息化器材 2:辅助器材 3:其他结算器材
        this.otherEquipmentData = data.equipments.filter((item) => ['3', '2'].includes(`${item.type}`))
        this.informationTechnologyEquipmentData = data.equipments.filter((item) => `${item.type}` === '1')
        if (!this.informationTechnologyEquipmentData.length) {
          // 如果 1.1信息化器材部分 为空那么 1.2库存及其它器材信息 变为1.1
          this.inventoryOtherEquipmentInfoNo = '1.1'
          // 手动设置已删除
          this.hasDeleteObj['EquipmentEquipmentSection'] = 1
        }
        // 安装调试费用
        this.installationDebuggingFees = data.installFees || []
        // 用于复位
        this.copyInstallationDebuggingFees = _.cloneDeep(this.installationDebuggingFees)

        // 人工费及其他
        this.laborCostsOtherExpensesData = data.laborCosts || []
        this.copyLaborCostsOtherExpensesData = _.cloneDeep(this.laborCostsOtherExpensesData)

        // 四、税费部分
        const taxFeeSectionData = data.taxs || []
        // 统一计税
        this.unifiedTaxFeeSectionData = taxFeeSectionData.filter((item) => `${item.taxType}` === '1')
        this.copyUnifiedTaxFeeSectionData = _.cloneDeep(this.unifiedTaxFeeSectionData)
        // 分项计税
        this.subItemTaxFeeSectionData = taxFeeSectionData.filter((item) => `${item.taxType}` === '2')
        this.copySubItemTaxFeeSectionData = _.cloneDeep(this.subItemTaxFeeSectionData)

        this.taxType = data.taxType
        this.installFeeType = data.installFeeType || 'SCALE'
        await this.getTaxFeeSectionTableData()
        // 总计数据
        this.billsData = data.bills || []
        this.isLoading = false
        this.isInit = this.baseInfoData.initialized
        if (!this.isInit) {
          await this.initTemplate()
        }
      } catch (e) {
        this.installationDebuggingFees = []
        this.informationTechnologyEquipmentData = []
        this.laborCostsOtherExpensesData = []
        this.billsData = []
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
        this.copySubItemTaxFeeSectionData = _.cloneDeep(this.subItemTaxFeeSectionData)
      } else {
        this.unifiedTaxFeeSectionData = res.map((item) => {
          item.totalPrice = 0
          return {
            ...item
          }
        })
        this.copyUnifiedTaxFeeSectionData = _.cloneDeep(this.unifiedTaxFeeSectionData)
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
     * 保存
     */
    async onConfirm() {
      try {
        // 校验计税方式
        if (this.installFeeType === 'FIX' && this.allEquipments.length) {
          const isValidateEquipments = this.validateFields(
            this.allEquipments,
            [
              'name',
              'installQuantity',
              'settleUnitPrice',
              'settled',
              'taxed',
              'expandName',
              'expandBrand',
              'expandModelNumber',
              'fixedInstallFee'
            ],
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
        }
        // 校验信息化器材部分
        // 【器材名称】name，【数量】installQuantity 【单价】settleUnitPrice，
        // 【合价】totalPrice，【是否结算】settled，【是否计税】taxed
        if (this.informationTechnologyEquipmentData.length) {
          const isValidateEquipments = this.validateFields(
            this.informationTechnologyEquipmentData,
            ['name', 'installQuantity', 'settleUnitPrice', 'settled', 'taxed'],
            {
              name: '器材名称',
              installQuantity: '数量',
              settleUnitPrice: '单价',
              totalPrice: '合价',
              settled: '是否结算',
              taxed: '是否计税'
            },
            '信息化器材部分'
          )
          if (!isValidateEquipments) {
            return
          }
        }
        if (this.otherEquipmentData.length) {
          const isValidateEquipments = this.validateFields(
            this.otherEquipmentData,
            ['name', 'installQuantity', 'settleUnitPrice', 'settled', 'taxed'],
            {
              name: '器材名称',
              installQuantity: '数量',
              settleUnitPrice: '单价',
              totalPrice: '合价',
              settled: '是否结算',
              taxed: '是否计税'
            },
            '设备器材部分'
          )
          if (!isValidateEquipments) {
            return
          }
        }
        // if (!this.getHasDelete('InventoryOtherEquipmentInfo') || !this.getHasDelete('EquipmentEquipmentSection')) {
        //   const isValidateEquipments = this.validateFields(
        //     this.otherEquipmentData,
        //     ['name', 'installQuantity', 'settleUnitPrice', 'totalPrice', 'settled', 'taxed'],
        //     {
        //       name: '器材名称',
        //       installQuantity: '数量',
        //       settleUnitPrice: '单价',
        //       totalPrice: '合价',
        //       settled: '是否结算',
        //       taxed: '是否计税'
        //     },
        //     '设备器材部分'
        //   )
        //   if (!isValidateEquipments) {
        //     return
        //   }
        // }

        // 校验安装调试费用
        if (this.installationDebuggingFees.length) {
          const isInstallationDebuggingFees = this.validateFields(
            this.installationDebuggingFees,
            this.installFeeType !== 'FIX' ? ['rate', 'taxed'] : ['taxed'],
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
        // if (!this.getHasDelete('InstallationDebuggingFeesTable')) {
        //   const isInstallationDebuggingFees = this.validateFields(
        //     this.installationDebuggingFees,
        //     ['rate', 'totalPrice', 'taxed'],
        //     {
        //       rate: '费率',
        //       totalPrice: '合价',
        //       taxed: '是否计税'
        //     },
        //     '安装调试费部分'
        //   )
        //   if (!isInstallationDebuggingFees) {
        //     return
        //   }
        // }

        if (this.laborCostsOtherExpensesData.length) {
          // 校验人工费及其他部分
          const isTaxFeeDataData = this.validateFields(
            this.laborCostsOtherExpensesData,
            ['body', 'explains', 'installQuantity', 'settleUnitPrice', 'taxed'],
            {
              body: '内容',
              explains: '说明',
              installQuantity: '数量',
              settleUnitPrice: '单价（元）',
              totalPrice: '合价（元）',
              taxed: '计税'
            },
            '人工费及其他部分'
          )
          if (!isTaxFeeDataData) {
            return
          }
        }

        // 校验四、税费部分
        if (!this.getHasDelete('TaxFeeSection')) {
          const isLaborCostsOtherExpensesData = this.validateFields(
            this.getTaxFeeData,
            ['body', 'rate'],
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

        // 1: 统一计税 unifiedTaxFeeSectionData
        const params = {
          bills: this.billsData, // 总计(元)
          equipments: [...this.otherEquipmentData, ...this.informationTechnologyEquipmentData], // 设备器材
          installFees: this.installationDebuggingFees, // 安装调试费用
          laborCosts: this.laborCostsOtherExpensesData, // 安装调试费用
          taxType: this.taxType, // 计税方式：1-统一计税、2-分项计税
          installFeeType: this.installFeeType, // 安装调试费类型
          taxs: this.getTaxFeeData, // 税费
          templateId: this.id // 结算模板ID/结算单ID
        }
        await updateTemplateDetail(params)
        this.$message.success('成功更新模板信息！')
        this.$router.replace(this.lastPageUrl)
      } catch (error) {
        error.errMsg && this.$message.error(error.errMsg)
      }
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
     * 点击取消
     */
    onCancel() {
      this.reload()
    },
    /**
     * 修改模块四、税费部分 * 请选择计税方式：
     */
    onChangeType(value) {
      this.taxType = value
    },
    /**
     * 删除哪个模块
     * @param type
     */
    onDelete(type) {
      console.log(type)
      this.hasDeleteObj[type] = 1
      // 如果删除了 安装调试费部分
      if (type === 'InstallationDebuggingFeesTable') {
        this.laborCostsOtherExpensesNo--
        this.taxFeeSectionNo--
        this.billsData = this.billsData.filter((item) => item.feeType !== 'installation')
        // 删除税费部分中的 安装调试
        this.subItemTaxFeeSectionData = this.subItemTaxFeeSectionData.filter((item) => item.type !== 4)
      } else if (type === 'LaborCostsOtherExpenses') {
        // 如果删除了 人工费及其他部分
        this.taxFeeSectionNo--
        this.billsData = this.billsData.filter((item) => item.feeType !== 'labor_cost')
        // 删除税费部分中的 人工费, 设计费
        this.subItemTaxFeeSectionData = this.subItemTaxFeeSectionData.filter((item) => ![1, 2].includes(item.type))
      } else if (type === 'EquipmentEquipmentSection') {
        console.log('删除信息化部分')
        // 删除了设备器材部分
        this.installationDebuggingFeesNo--
        this.laborCostsOtherExpensesNo--
        this.taxFeeSectionNo--
        // 特殊处理第一部分 将数据删除 隐藏模块
        this.otherEquipmentData = []
        this.informationTechnologyEquipmentData = []
        this.isDeleteNoOnePointTwo = true
        this.billsData = this.billsData.filter((item) => item.feeType !== 'equipment')
        // 代表连着删除1.2了
        this.hasDeleteObj['InventoryOtherEquipmentInfo'] = 1
        // 删除税费部分中的 设备器材费-税费
        this.subItemTaxFeeSectionData = this.subItemTaxFeeSectionData.filter((item) => ![3].includes(item.type))
      } else if (type === 'TaxFeeSection') {
        // 删除税费部分
        this.billsData = this.billsData.filter((item) => item.feeType !== 'tax')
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
    }
  }
}
</script>

<style scoped lang="scss">
.settlement-template-management-detail {
  margin: 20px;
}
</style>
