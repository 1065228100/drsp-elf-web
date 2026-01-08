<!--  结算预览详情 -->
<template>
  <div class="settle-preview-detail preview-download-detail-wrapper">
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
          <div class="label">任务名称：</div>
          <div class="span4">{{ orderData.taskName || '--' }}</div>
        </div>
        <div class="content-item">
          <div class="label">巡检周期：</div>
          <div class="span4">{{ orderData.cycle || '--' }}</div>
        </div>
        <div class="content-item">
          <div class="label">任务起止日期：</div>
          <div class="span4">{{ formatTime1(orderData.startTime, orderData.endTime) }}</div>
        </div>
        <div class="content-item">
          <div class="label">项目名称：</div>
          <div class="span4">{{ orderData.maintainName || '--' }}</div>
        </div>
        <div class="content-item">
          <div class="label">合同方：</div>
          <div class="span4">{{ orderData.customerName || '--' }}</div>
        </div>
        <div class="content-item">
          <div class="label">所属客户商：</div>
          <div class="span4">{{ orderData.customerTenantName || '--' }}</div>
        </div>
        <div class="content-item">
          <div class="label">工单绩效总和：</div>
          <div>{{ orderData.totalScore || '--' }}</div>
        </div>
        <div class="content-item">
          <div class="label">负责站点：</div>
          <div class="span4">{{ orderData.providerName || '--' }}</div>
        </div>
        <div class="content-item">
          <div class="label">创建时间：</div>
          <div class="value">{{ formatTime(orderData.orderCreateTime) }}</div>
        </div>
        <div class="content-item">
          <div class="label">完工时间：</div>
          <div class="value">{{ formatTime(orderData.orderFinishTime) }}</div>
        </div>
      </div>
    </div>
    <!-- 维保费 -->
    <MaintenanceFees
      class="preview-download"
      :isPreview="true"
      :isDisabled="true"
      :is-delete="false"
      :is-show-tool-tip="false"
      :has-delete="false"
      :data="maintenanceFeesData"
      :isLook="true"
      v-if="getIsShowModule('MAINTENANCE')"
    />

    <!--  1.1信息化器材部分  -->
    <!-- <EquipmentEquipmentSection
      class="preview-download"
      :isPreview="true"
      :isDisabled="true"
      :is-delete="false"
      :is-show-tool-tip="false"
      :no0="getNoLabel(equipmentEquipmentSectionNo)"
      v-if="getIsShowModule('PROMOTION_EQUIPMENT') && informationTechnologyEquipmentData.length"
      :data="informationTechnologyEquipmentData"
      :isLook="true"
    /> -->
    <!--  1.2库存及其它器材信息  -->
    <!-- <InventoryOtherEquipmentInfo
      class="preview-download"
      :isPreview="true"
      :no0="getNoLabel(equipmentEquipmentSectionNo)"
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
      :no0="getNoLabel(equipmentEquipmentSectionNo)"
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
      <div class="flex" style="margin-top: 16px" v-if="attachmentFiles && attachmentFiles.length">
        <div class="flex">
          <div>相关附件：</div>
          <div class="attachment-list">
            <div v-for="(file, index) in attachmentFiles" :key="index" class="attachment-item">
              <i class="el-icon-document"></i>
              <span>{{ file.name }}</span>
            </div>
          </div>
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
      <div class="flex-start" v-if="performance.relationCode">
        <div style="width: 90px">外包结算单：</div>
        <div>{{ performance.name || '--' }}</div>
        <span style="margin-left: 16px">结算单号： {{ performance.relationCode || '--' }}</span>
        <span style="margin-left: 16px"
          >外包审定金额：
          {{ ['', undefined, null].includes(performance.originalScore) ? '--' : performance.originalScore }} 元</span
        >
      </div>
    </div>
  </div>
</template>

<script>
import dayjs from 'dayjs'
import TableTitle from '../../settlementCenter/components/TableTitle.vue'
import EquipmentEquipmentSection from '../../settlementCenter/components/EquipmentEquipmentSection.vue'
import MaintenanceFees from '../../settlementCenter/components/MaintenanceFees.vue'
import InventoryOtherEquipmentInfo from '../../settlementCenter/components/InventoryOtherEquipmentInfo.vue'
import InstallationDebuggingFeesTable from '../../settlementCenter/components/InstallationDebuggingFeesTable.vue'
import TaxFeeSection from '../../settlementCenter/components/TaxFeeSection.vue'
import BillsDataTable from '../../settlementCenter/components/BillsDataTable.vue'
import AllEquipments from '@/views/settlementCenter/components/AllEquipments.vue'
export default {
  name: 'SettlePreviewDetail',
  components: {
    TableTitle,
    EquipmentEquipmentSection,
    MaintenanceFees,
    InventoryOtherEquipmentInfo,
    InstallationDebuggingFeesTable,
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
    maintenanceFeesData: {
      type: Array,
      default: () => []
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
    },
    attachmentFiles: {
      type: Array,
      default: () => []
    }
  },
  data() {
    return {
      equipmentEquipmentSectionNo: 2, // 设备器材部分
      installationDebuggingFeesNo: 3, // 安装调试费部分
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
     * 格式化起止时间
     */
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
.settle-preview-detail {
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

  .attachment-list {
    display: flex;
    flex-direction: column;
    padding-left: 8px;

    .attachment-item {
      display: flex;
      align-items: center;
      margin-bottom: 8px;

      i {
        margin-right: 5px;
        color: #409eff;
      }
    }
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
