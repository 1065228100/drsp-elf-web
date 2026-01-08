<!-- 出入库详情 -->
<template>
  <div class="stockDetail">
    <BackToLastPage ref="backToLastPage" title="备件详情" :lastPageUrl="lastPageUrl" />
    <div class="app-container main-page monitor-process-page contentSetting engineering-detail-wrap stockDetail">
      <div class="receipt">
        <el-row class="orderHeader">
          <el-col :span="16">
            <span class="orderNumber">{{ titleType }}单编号：{{ receipt.orderNo | filterStr }}</span>
            <!-- <receipt-tag class="tagStyle" :status="receipt.statusDesc" /> -->
            <!-- <el-button class="linkStyle" size="medium" type="text" @click="$refs.flowInfo.initData()"
              >跟踪流程</el-button
            > -->
          </el-col>
          <el-col :span="8" class="amountInfo">
            <el-button type="primary" v-hasPermission="'export'" class="editButton" size="mini" @click="handleExport"
              >导出</el-button
            >
          </el-col>
        </el-row>

        <el-divider></el-divider>
        <el-row :gutter="20" class="orderDetails">
          <el-col :span="8" class="alignLabel">
            <label>{{ titleType }}仓库：</label> <span>{{ receipt.warehouseName | filterStr }}</span>
          </el-col>
          <el-col :span="8" class="alignLabel">
            <label>仓库所属机构：</label> <span>{{ receipt.customerName | filterStr }}</span>
          </el-col>
          <el-col :span="8" class="alignLabel">
            <label>{{ titleType }}类型：</label> <span>{{ receipt.flowTypeDesc | filterStr }}</span>
          </el-col>
          <el-col :span="8" class="alignLabel">
            <label>{{ titleType }}日期：</label> <span>{{ receipt.createTime | formatDateFilter }}</span>
          </el-col>
          <el-col :span="8" class="alignLabel">
            <label>操作人员：</label> <span>{{ receipt.creatorName | filterStr }}</span>
          </el-col>
          <el-col :span="8" class="alignLabel">
            <label>操作时间：</label> <span>{{ receipt.createTime | formatDateFilter }}</span>
          </el-col>
          <el-col :span="8" class="alignLabel">
            <label>{{ titleType }}产品|备件数：</label>
            <span>{{ receipt.groupCount }} | {{ receipt.storeQuantity }}</span>
          </el-col>
          <el-col :span="16" class="alignLabel">
            <label>{{ titleType }}备注：</label> <span>{{ receipt.memo | filterStr }}</span>
          </el-col>
        </el-row>
        <el-row :gutter="20" class="orderDetails">
          <el-col :span="24" class="alignLabel">
            <label>{{ titleType }}附件：</label>
            <div class="attachment-list">
              <template v-if="receipt.attachmentFiles && receipt.attachmentFiles.length">
                <div v-for="(file, index) in receipt.attachmentFiles" :key="index" class="attachment-item">
                  <template v-if="isImageFile(file)">
                    <el-image
                      :src="file"
                      :preview-src-list="getImagePreviewList()"
                      fit="cover"
                      class="attachment-image"
                    >
                      <div slot="error" class="image-slot">
                        <i class="el-icon-picture-outline"></i>
                      </div>
                    </el-image>
                  </template>
                  <template v-else>
                    <a :href="file" target="_blank">
                      <i class="el-icon-document"></i>
                      {{ getFileName(file) }}
                    </a>
                  </template>
                </div>
              </template>
              <span v-else>--</span>
            </div>
          </el-col>
        </el-row>
      </div>
      <!-- 备件信息列表 -->
      <div class="stock-list">
        <warehouse-title style="border: unset" title="备件清单" />
        <!-- 列表 -->
        <el-table class="stock-table" :data="receipt.equipmentContents || []" stripe>
          <el-table-column prop="date" label="序号" type="index" width="80" align="center" />
          <el-table-column prop="groupName" label="备件类型" min-width="180" align="center" />
          <el-table-column prop="equipmentName" label="备件名称" align="center" min-width="180" />
          <el-table-column prop="modelNumber" label="型号" align="center" min-width="180" />
          <el-table-column prop="brand" label="品牌" align="center" min-width="180" />
          <el-table-column prop="unit" label="单位" align="center" min-width="180" />
          <el-table-column
            :prop="titleType === '入库' ? 'applyQuantity' : 'assignQuantity'"
            :label="`${titleType}数量`"
            align="center"
            min-width="180"
          />
          <el-table-column prop="createTime" :label="`${titleType}日期`" align="center" min-width="180">
            <template slot-scope="scope">
              {{ receipt.createTime | formatDateFilter }}
            </template>
          </el-table-column>
        </el-table>
      </div>
    </div>
    <!-- 流程弹窗 -->
    <FlowInfo ref="flowInfo" :orderNo="receipt.orderNo" :orderEvents="receiptTypeFlowList" />
  </div>
</template>

<script>
import ReceiptTag from '@/views/CollectionCenter/components/ReceiptTag.vue'
import WarehouseTitle from '@/views/warehouseConfiguration/warehouseStock/components/WarehouseTitle.vue'
import BackToLastPage from '@/components/backToLastPage/index'
import FlowInfo from '@/views/order/publicComponents/flowInfo.vue'
import dayjs from 'dayjs'
import ApiSystem from '@/apis/system'
import downLoadFile from '@/utils/downLoadFile'

export default {
  name: 'stockDetail',
  components: { BackToLastPage, FlowInfo, ReceiptTag, WarehouseTitle },
  props: {},
  data() {
    return {
      receipt: {},
      receiptTypeFlowList: []
    }
  },
  filters: {
    formatDateFilter(val) {
      return val ? dayjs(+val).format('YYYY-MM-DD') : '--'
    },
    filterStr(val) {
      return val || '--'
    }
  },
  computed: {
    lastPageUrl() {
      return this.$route.query.back || '/stockManagement'
    },
    orderNo() {
      return this.$route.query.orderNo
    },
    titleType() {
      return this.orderNo && this.orderNo.includes('RKD') ? '入库' : '出库'
    }
  },
  created() {
    this.getOrderDetail()
  },
  methods: {
    async getOrderDetail() {
      try {
        console.log(this.orderNo)
        if (!this.orderNo) return
        const data = await ApiSystem.warehouseStockOrderDetailAPI({ orderNo: this.orderNo })
        this.receipt = data || {}
      } catch (error) {
        console.log(error)
        error.errMsg && this.$message.error(error.errMsg)
      }
    },
    isImageFile(url) {
      const imageExtensions = ['.jpg', '.jpeg', '.png', '.gif', '.bmp', '.webp']
      return imageExtensions.some((ext) => url.toLowerCase().endsWith(ext))
    },
    getFileName(url) {
      return url.split('/').pop()
    },
    getImagePreviewList() {
      return (
        (this.receipt.attachmentFiles && this.receipt.attachmentFiles.filter((file) => this.isImageFile(file))) || []
      )
    },
    handleExport() {
      // 导出功能实现

      downLoadFile('/api/drsp_elf/warehouse/stock/order/preview', `${this.titleType}单-${this.orderNo}.pdf`, 'POST', {
        orderNo: this.orderNo
      })
    }
  }
}
</script>

<style scoped lang="less">
.stockDetail {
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
.attachment-list {
  flex: 1;
  .attachment-item {
    display: inline-block;
    margin: 0 12px 12px 0;
    vertical-align: top;

    .attachment-image {
      width: 100px;
      height: 100px;
      border-radius: 4px;
      cursor: pointer;
      object-fit: cover;
    }

    a {
      color: #1890ff;
      text-decoration: none;
      display: flex;
      align-items: center;

      i {
        margin-right: 4px;
      }

      &:hover {
        text-decoration: underline;
      }
    }
  }
}
</style>
