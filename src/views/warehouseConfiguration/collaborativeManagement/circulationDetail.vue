<!-- 流转单详情 -->
<template>
  <div class="circulationDetail">
    <BackToLastPage ref="backToLastPage" title="流转单详情" :lastPageUrl="lastPageUrl" />
    <div class="app-container main-page monitor-process-page contentSetting engineering-detail-wrap circulationDetail">
      <div class="receipt">
        <el-row class="orderHeader">
          <el-col :span="16">
            <span class="orderNumber">流转单单编号：{{ orderDetail.orderNo | filterStr }}</span>
            <receipt-tag class="tagStyle" :status="orderDetail.status" />

            <el-button class="linkStyle" size="medium" type="text" @click="$refs.flowInfo.initData()"
              >跟踪流程</el-button
            >
          </el-col>
          <el-col :span="8" class="amountInfo"> </el-col>
        </el-row>
        <el-divider></el-divider>
        <!-- 服务商 -->
        <el-row :gutter="20" class="orderDetails" v-if="!customerQueryFlag">
          <el-col :span="8" class="alignLabel">
            <label>目标客户商：</label> <span>{{ orderDetail.customerName | filterStr }}</span>
          </el-col>
          <el-col :span="8" class="alignLabel">
            <label>目标机构网点：</label> <span>{{ orderDetail.customerTenantName | filterStr }}</span>
          </el-col>
          <el-col :span="8" class="alignLabel">
            <label>服务场景：</label> <span>{{ orderDetail.sceneName | filterStr }}</span>
          </el-col>
          <el-col :span="8" class="alignLabel">
            <label>流转类型：</label> <span>{{ orderDetail.flowTypeDesc | filterStr }}</span>
          </el-col>
          <el-col :span="8" class="alignLabel">
            <label>申请产品|备件数：</label> <span>{{ orderDetail.applyQuantity | filterStr }}</span>
          </el-col>
          <el-col :span="8" class="alignLabel">
            <label>分配产品|备件数：</label>
            <span>{{ orderDetail.groupCount || 0 }} | {{ orderDetail.assignQuantity || 0 }}</span>
          </el-col>
          <el-col :span="8" class="alignLabel">
            <label>申请服务站点：</label> <span>{{ orderDetail.warehouseName | filterStr }}</span>
          </el-col>
          <el-col :span="8" class="alignLabel">
            <label>操作人员：</label> <span>{{ orderDetail.creatorName | filterStr }}</span>
          </el-col>

          <el-col :span="16" class="alignLabel">
            <label>申请备注：</label> <span>{{ orderDetail.memo | filterStr }}</span>
          </el-col>
        </el-row>
        <!-- 客户商 -->
        <el-row :gutter="20" class="orderDetails" v-else>
          <el-col :span="8" class="alignLabel">
            <label>目标机构网点：</label> <span>{{ orderDetail.customerTenantName | filterStr }}</span>
          </el-col>
          <el-col :span="8" class="alignLabel">
            <label>服务场景：</label> <span>{{ orderDetail.sceneName | filterStr }}</span>
          </el-col>
          <el-col :span="8" class="alignLabel">
            <label>流转类型：</label> <span>{{ orderDetail.flowTypeDesc | filterStr }}</span>
          </el-col>
          <el-col :span="8" class="alignLabel">
            <label>申请服务商：</label> <span>{{ orderDetail.tenantName | filterStr }}</span>
          </el-col>

          <el-col :span="8" class="alignLabel">
            <label>申请产品|备件数：</label> <span>{{ orderDetail.applyQuantity | filterStr }}</span>
          </el-col>
          <el-col :span="8" class="alignLabel">
            <label>分配产品|备件数：</label>
            <span>{{ orderDetail.groupCount || 0 }} | {{ orderDetail.assignQuantity || 0 }}</span>
          </el-col>
          <el-col :span="8" class="alignLabel">
            <label>申请服务站点：</label> <span>{{ orderDetail.providerName | filterStr }}</span>
          </el-col>
          <el-col :span="8" class="alignLabel">
            <label>操作人员：</label> <span>{{ orderDetail.creatorName | filterStr }}</span>
          </el-col>
          <el-col :span="8" class="alignLabel">
            <label>申请时间：</label> <span>{{ orderDetail.createTime | formatDateFilter }}</span>
          </el-col>
          <el-col :span="16" class="alignLabel">
            <label>申请备注：</label> <span>{{ orderDetail.memo | filterStr }}</span>
          </el-col>
        </el-row>
      </div>
      <!-- 分配信息 -->
      <distribution-info v-if="orderDetail.flowType !== 'RETURN_REQUEST'" :orderDetial="orderDetail" />
      <!-- 分配信息 -->

      <!-- 领用信息 -->
      <receive-info v-if="orderDetail.flowType !== 'RETURN_REQUEST'" :orderDetial="orderDetail" />
      <!-- 领用信息 -->

      <!-- 确认信息 -->
      <confirm-info :orderDetial="orderDetail" />
      <!-- 确认信息 -->

      <!-- 备件信息列表 -->
      <div class="stock-list">
        <warehouse-title style="border: unset" title="备件清单" />
        <!-- 列表 -->
        <el-table class="stock-table" :data="orderDetail.equipmentContents" stripe v-loading="loading">
          <el-table-column prop="date" label="序号" type="index" width="80" align="center" />
          <el-table-column prop="groupName" label="备件类型" min-width="180" align="center" />
          <el-table-column prop="equipmentName" label="备件名称" align="center" min-width="180" />
          <el-table-column prop="modelNumber" label="型号" align="center" min-width="180" />
          <el-table-column prop="brand" label="品牌" align="center" min-width="180" />
          <el-table-column prop="unit" label="单位" align="center" min-width="180" />
          <el-table-column prop="applyQuantity" label="申请数量" align="center" min-width="180" />
          <!-- <el-table-column prop="applyTime" label="申请日期" align="center" min-width="180">
            <template slot-scope="scope">
              {{ scope.row.applyTime | formatDateFilter }}
            </template>
          </el-table-column> -->
          <el-table-column prop="assignQuantity" label="分配数量" align="center" min-width="180" />
          <!-- <el-table-column prop="assignTime" label="分配日期" align="center" min-width="180">
            <template slot-scope="scope">
              {{ scope.row.assignTime | formatDateFilter }}
            </template>
          </el-table-column> -->
        </el-table>
      </div>
    </div>
    <!-- 流程弹窗 -->
    <FlowInfo ref="flowInfo" :orderNo="orderDetail.orderNo" :orderEvents="transferOrderStatusFlowList" />
  </div>
</template>

<script>
import ReceiptTag from '@/views/warehouseConfiguration/collaborativeManagement/components/FlowTag.vue'
import WarehouseTitle from '@/views/warehouseConfiguration/warehouseStock/components/WarehouseTitle.vue'

import BackToLastPage from '@/components/backToLastPage/index'
import FlowInfo from '@/views/order/publicComponents/flowInfo.vue'
import dayjs from 'dayjs'
import DistributionInfo from './components/DistributionInfo.vue'
import ReceiveInfo from './components/ReceiveInfo'
import ConfirmInfo from './components/ConfirmInfo'
import warehouseApi from '@/apis/warehouse'
import { transferOrderStatusFlowList } from '@/utils/enum'
export default {
  name: 'circulationDetail',
  components: { BackToLastPage, FlowInfo, ReceiptTag, WarehouseTitle, DistributionInfo, ReceiveInfo, ConfirmInfo },
  props: {},
  data() {
    return {
      loading: false,
      orderDetail: {},
      transferOrderStatusFlowList
    }
  },
  filters: {
    // 时间格式化
    formatDateFilter(val) {
      return val ? dayjs(+val).format('YYYY-MM-DD HH:mm:ss') : '--'
    },

    filterStr(val) {
      return val ? val : '--'
    }
  },
  computed: {
    lastPageUrl() {
      return this.$route.query.back || ''
    },
    customerQueryFlag() {
      return this.$route.query.customerQueryFlag || ''
    }
  },
  watch: {},
  created() {
    this.getOrderDetail()
  },
  methods: {
    // 获取流转单详情
    async getOrderDetail() {
      try {
        this.loading = true
        const res = await warehouseApi.getFlowOrderDetail({
          orderNo: this.$route.query.orderNo
        })
        this.orderDetail = res
      } catch (error) {
        console.error(error)
      } finally {
        this.loading = false
      }
    },
    handleExport() {}
  }
}
</script>

<style scoped lang="less">
.circulationDetail {
  height: 1000px;
  background: none;
  height: calc(100vh - 56px);
  overflow-y: auto;
}
.receipt {
  margin-bottom: 20px;
  padding: 15px 20px;
  border: 1px solid #e0e0e0;
  border-radius: 4px;
  background-color: #fff;

  .orderHeader {
    display: flex;
    justify-content: space-between;
    align-items: center;
    font-size: 16px;
    font-weight: bold;
    margin-bottom: 10px;

    .tagStyle {
      margin-left: 10px;
    }

    .linkStyle {
      margin-left: 20px;
    }

    .amountInfo {
      text-align: right;
      color: #ff6600;
      font-weight: bold;
      font-size: 18px;
    }
  }

  .alignLabel {
    display: flex;
    margin-bottom: 20px;
    label {
      min-width: 120px;
      font-weight: bold;
      text-align: right;
    }
  }
}
.stock-list {
  background-color: #fff;
  padding-bottom: 20px;
}
.stock-table {
  width: 100%;
  padding: 20px;
  padding-top: 0;
}
</style>
