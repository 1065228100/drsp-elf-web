<!--  维修工程结算预览详情 -->
<template>
  <div class="main-preview-detail preview-download-detail-wrapper">
    <div class="top-content">
      <div class="header-info">
        <h3>工单编号： {{ orderData.orderNo || '--' }}</h3>
        <div class="amount">
          结算金额： {{ [null, undefined].includes(orderData.amount) ? '--' : orderData.amount }} 元
        </div>
      </div>
      <el-divider class="divider" />
      <div class="content">
        <div class="content-item">
          <div class="label">报修时间：</div>
          <div class="value">{{ formatTime(orderData.orderCreateTime) || '--' }}</div>
        </div>
        <div class="content-item">
          <div class="label">客户商：</div>
          <div class="span4">{{ orderData.customerTenantName || '--' }}</div>
        </div>
        <div class="content-item">
          <div class="label">网点名称：</div>
          <div class="value">{{ orderData.customerName }}</div>
        </div>
        <div class="content-item">
          <div class="label">报修人：</div>
          <div>{{ orderData.orderCreatorDesc || '--' }}</div>
        </div>
        <div class="content-item">
          <div class="label">完工时间：</div>
          <div class="value">{{ formatTime(orderData.orderFinishTime) }}</div>
        </div>
        <div class="content-item">
          <div class="label">服务站点：</div>
          <div class="span4">{{ orderData.providerName || '--' }}</div>
        </div>
        <div class="content-item">
          <div class="label">工程师：</div>
          <div class="value">{{ orderData.engineerName || '--' }}</div>
        </div>
        <div class="content-item">
          <div class="label">工单绩效：</div>
          <div>{{ orderData.totalScore || '--' }}</div>
        </div>
        <div class="content-item">
          <div class="label">服务信息：</div>
          <div>{{ orderData.finishDescription || '--' }}</div>
        </div>
      </div>
    </div>
    <!-- 1.1信息化器材部分 -->
    <!-- <EquipmentEquipmentSection
      class="preview-download"
      :isPreview="true"
      :isDisabled="true"
      :is-delete="false"
      :is-show-tool-tip="false"
      v-if="getIsShowModule('PROMOTION_EQUIPMENT') && informationTechnologyEquipmentData.length"
      :data="informationTechnologyEquipmentData"
      :isLook="true"
    /> -->
    <!--  1.2库存及其它器材信息  -->
    <!-- <InventoryOtherEquipmentInfo
      class="preview-download"
      :isPreview="true"
      v-if="getIsShowModule('EQUIPMENT') && isShowInventoryOtherEquipmentInfo"
      :is-show-tool-tip="false"
      :is-delete="false"
      :isShowTitle="!(getIsShowModule('PROMOTION_EQUIPMENT') && informationTechnologyEquipmentData.length)"
      :no="inventoryOtherEquipmentInfoNo"
      :data="otherEquipmentData"
      :isLook="true"
    /> -->
    <AllEquipments
      :isPreview="true"
      :data="[...informationTechnologyEquipmentData, ...otherEquipmentData]"
      :isLook="true"
      :no="inventoryOtherEquipmentInfoNo"
      :installFeeType="installFeeType"
    />
    <!--  二、安装调试费部分   -->
    <InstallationDebuggingFeesTable
      :installFeeType="installFeeType"
      :isShowDeleteBtn="false"
      v-if="getIsShowModule('INSTALL_FEE')"
      :isShowAdd="false"
      class="preview-download"
      :isPreview="true"
      :data="installationDebuggingFees"
      :copyInstallationDebuggingFees="copyInstallationDebuggingFees"
      :otherEquipmentData="otherEquipmentData"
      :informationTechnologyEquipmentData="informationTechnologyEquipmentData"
      :isLook="true"
      :no="getNoLabel(installationDebuggingFeesNo)"
    />

    <!--  三、人工费及其他部分   -->
    <LaborCostsOtherExpenses
      :isShowDeleteBtn="false"
      v-if="getIsShowModule('LABOR_COSTS')"
      :isLook="true"
      class="preview-download"
      :isPreview="true"
      :data="laborCostsOtherExpensesData"
      :copyLaborCostsOtherExpensesData="copyLaborCostsOtherExpensesData"
      :no="getNoLabel(laborCostsOtherExpensesNo)"
    />

    <!--   四、税费部分   -->
    <TaxFeeSection
      :isShowDeleteBtn="false"
      v-if="getIsShowModule('TAX')"
      ref="tax_fee_section"
      :isLook="true"
      class="preview-download"
      :isPreview="true"
      :installationDebuggingFees="installationDebuggingFees"
      :laborCostsOtherExpensesData="laborCostsOtherExpensesData"
      :equipmentData="[...informationTechnologyEquipmentData, ...otherEquipmentData]"
      :copySubItemTaxFeeSectionData="copySubItemTaxFeeSectionData"
      :copyUnifiedTaxFeeSectionData="copyUnifiedTaxFeeSectionData"
      :subItemTaxFeeSectionData="subItemTaxFeeSectionData"
      :unifiedTaxFeeSectionData="unifiedTaxFeeSectionData"
      :no="getNoLabel(taxFeeSectionNo)"
      :type="taxType"
    />

    <!--   总计(元)   -->
    <BillsDataTable
      :isShowZeroRed="false"
      :isShowInputMemo="false"
      class="preview-download"
      :isPreview="true"
      :data="billsData"
      :equipmentData="getEquipments"
      :installationDebuggingFees="installationDebuggingFees"
      :laborCostsOtherExpensesData="laborCostsOtherExpensesData"
      :taxFeeData="getTaxFeeData"
      :isLook="true"
    />

    <div class="main-page mb20">
      <TableTitle title="结算说明" />
      <div class="flex">
        <div class="flex">
          <div>结算说明：</div>
          <div class="memo-text">{{ memo || '--' }}</div>
        </div>
      </div>
    </div>

    <!--    信息化相关    -->
    <div class="main-page mb20" v-if="isShowContractCode">
      <TableTitle title="信息化相关" />
      <div class="flex-start" style="margin-bottom: 10px" v-if="contractCode">
        <div style="width: 90px">项目合同：</div>
        <div>{{ getContractName() }}</div>
        <span style="margin-left: 16px">合同编号： {{ contractCode }}</span>
      </div>
    </div>
  </div>
</template>

<script>
import dayjs from 'dayjs'
import TableTitle from '../../settlementCenter/components/TableTitle.vue'
import EquipmentEquipmentSection from '../../settlementCenter/components/EquipmentEquipmentSection.vue'
import InventoryOtherEquipmentInfo from '../../settlementCenter/components/InventoryOtherEquipmentInfo.vue'
import InstallationDebuggingFeesTable from '../../settlementCenter/components/InstallationDebuggingFeesTable.vue'
import LaborCostsOtherExpenses from '../../settlementCenter/components/LaborCostsOtherExpenses.vue'
import TaxFeeSection from '../../settlementCenter/components/TaxFeeSection.vue'
import BillsDataTable from '../../settlementCenter/components/BillsDataTable.vue'
import AllEquipments from '@/views/settlementCenter/components/AllEquipments.vue'
export default {
  name: 'MainPreviewDetail',
  components: {
    TableTitle,
    EquipmentEquipmentSection,
    InventoryOtherEquipmentInfo,
    InstallationDebuggingFeesTable,
    LaborCostsOtherExpenses,
    TaxFeeSection,
    BillsDataTable,
    AllEquipments
  },
  props: {
    installFeeType: {
      type: String
    },
    orderData: {
      type: Object,
      default: () => ({})
    },
    otherEquipmentData: {
      type: Array,
      default: () => []
    },
    informationTechnologyEquipmentData: {
      type: Array,
      default: () => []
    },
    installationDebuggingFees: {
      type: Array,
      default: () => []
    },
    copyInstallationDebuggingFees: {
      type: Array,
      default: () => []
    },
    laborCostsOtherExpensesData: {
      type: Array,
      default: () => []
    },
    copyLaborCostsOtherExpensesData: {
      type: Array,
      default: () => []
    },
    subItemTaxFeeSectionData: {
      type: Array,
      default: () => []
    },
    unifiedTaxFeeSectionData: {
      type: Array,
      default: () => []
    },
    copySubItemTaxFeeSectionData: {
      type: Array,
      default: () => []
    },
    copyUnifiedTaxFeeSectionData: {
      type: Array,
      default: () => []
    },
    billsData: {
      type: Array,
      default: () => []
    },
    taxType: {
      type: Number,
      default: 2
    },
    memo: {
      type: String,
      default: ''
    },
    performance: {
      type: Object,
      default: () => ({})
    },
    contractCode: {
      type: String,
      default: ''
    },
    contractList: {
      type: Array,
      default: () => []
    },
    moduleConfig: {
      type: [String, Array],
      default: () => []
    }
  },
  data() {
    return {
      installationDebuggingFeesNo: 2, // 安装调试费部分
      laborCostsOtherExpensesNo: 3, // 人工费及其他部分的序号
      taxFeeSectionNo: 4, // 税费部分的序号
      inventoryOtherEquipmentInfoNo: '1.2',
      isShowInventoryOtherEquipmentInfo: true // 是否显示1.1库存及其它器材信息
    }
  },
  mounted() {
    // 如果信息化器材部分为空，调整序号
    if (!this.informationTechnologyEquipmentData || !this.informationTechnologyEquipmentData.length) {
      this.inventoryOtherEquipmentInfoNo = '1.1'
    }
  },
  computed: {
    // 根据计税方式获取现在渲染的表格
    getTaxFeeData() {
      return this.taxType === 1 ? this.unifiedTaxFeeSectionData : this.subItemTaxFeeSectionData
    },
    /**
     * 获取设备器材数据
     * @returns {*[]}
     */
    getEquipments() {
      return [...this.informationTechnologyEquipmentData, ...this.otherEquipmentData].filter((item) => !!item)
    },
    /**
     * 获取是否显示当前模块
     * @param type
     * @returns {*}
     */
    getIsShowModule() {
      return (type) => {
        return (this.orderData.contentModules || []).includes(type)
      }
    },
    // 是否展示合同编号
    isShowContractCode() {
      return this.moduleConfig.includes('INFO_SETTLE') && this.orderData.projectCode
    }
  },
  methods: {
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
     * 格式化时间
     * @param time
     * @returns {string}
     */
    formatTime(time) {
      if (!time) {
        return '--'
      }
      return dayjs(time * 1).format('YYYY-MM-DD HH:mm')
    },
    /**
     * 获取合同名称
     */
    getContractName() {
      const contract = (this.contractList || []).find((item) => item.contractCode === this.contractCode)
      return contract ? contract.contractName : '--'
    }
  }
}
</script>

<style scoped lang="scss">
.main-preview-detail {
  .divider {
    margin: 10px 0;
  }
  .header-info {
    display: flex;
    justify-content: space-between;
    align-items: center;

    .amount {
      font-size: 16px;
      font-weight: 600;
      color: #fd7218;
    }
  }
  .top-content {
    padding: 16px;
    margin-bottom: 16px;
    border: 1px solid #e5e5e5;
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
        width: 100px;
        text-align: right;
        flex-shrink: 0;
      }

      .span4 {
        flex: 1;
        padding-left: 8px;
      }

      .value {
        padding-left: 8px;
      }
    }
  }

  .memo-text {
    width: 400px;
    padding-left: 8px;
    min-height: 80px;
    word-break: break-all;
  }

  .mb20 {
    margin-bottom: 20px;
  }

  .flex {
    display: flex;
  }

  .flex-start {
    display: flex;
    align-items: center;
  }
}
</style>
<style lang="scss">
.preview-download-detail-wrapper .maintenance-fees .title {
  background-color: #ffff;
  font-weight: bold;
  color: #333;
}
.preview-download-detail-wrapper .inventory-other-equipment-info .title {
  background-color: #ffff;
  font-weight: bold;
  color: #333;
}
.preview-download-detail-wrapper .labor-costs-other-expenses .title {
  background-color: #ffff;
  font-weight: bold;
  color: #333;
}
.preview-download-detail-wrapper .tax-fee-section .title {
  background-color: #ffff;
  font-weight: bold;
  color: #333;
}
.preview-download-detail-wrapper .maintenance-fees .title {
  background-color: #ffff;
  font-weight: bold;
  color: #333;
}
.preview-download-detail-wrapper .bills-data-table .title {
  background-color: #ffff;
  font-weight: bold;
  color: #333;
}
.preview-download-detail-wrapper .el-table .el-table__cell {
  background-color: #ffff !important;
}
.preview-download-detail-wrapper .el-table .el-table__body tr.current-row > td.el-table__cell {
  background-color: #ffff !important;
}
</style>
