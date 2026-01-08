<!-- 出入库台账详情 -->
<template>
  <div>
    <backToLastPage ref="backToLastPage" title="出入库台账详情" :lastPageUrl="lastPageUrl" />
    <div class="app-container stock-detail-page contentSetting" v-loading="pageLoading">
      <!-- 头部信息卡片 -->
      <div class="header-card">
        <div class="device-info">
          <div class="device-base">
            <div class="device-main">
              <div class="device-name">{{ detailInfo.deviceName }}</div>
            </div>
          </div>
          <div class="divider"></div>
          <div class="device-detail">
            <div class="detail-item">
              <div class="detail-label">设备状态</div>
              <div class="detail-value">{{ detailInfo.statusName }}</div>
            </div>
            <div class="detail-item">
              <div class="detail-label">所在库房</div>
              <div class="detail-value">{{ detailInfo.warehouseName }}</div>
            </div>
            <div class="detail-item">
              <div class="detail-label">负责人</div>
              <div class="detail-value">{{ detailInfo.inWarehouseName }}</div>
            </div>
          </div>
        </div>
        <div class="operation-btns">
          <el-button class="edit-btn" v-hasPermission="'edit'" @click="handleEdit">编辑</el-button>
          <el-button class="delete-btn" v-hasPermission="'delete'" @click="handleDelete">删除</el-button>
        </div>
      </div>

      <!-- 设备信息 -->
      <div class="detail-container">
        <div class="detail-title-box fbc">
          <p class="detail-title">设备信息</p>
        </div>
        <div class="info-content">
          <ItemLine
            :titleWidth="defaultTitleWidth"
            label="固定资产编号"
            :cont="detailInfo.fixedAssetNum || '--'"
            :disabled="true"
          />
          <ItemLine :titleWidth="defaultTitleWidth" label="设备名称" :cont="detailInfo.deviceName || '--'" />
          <ItemLine :titleWidth="defaultTitleWidth" label="型号规格" :cont="detailInfo.specification || '--'" />
          <ItemLine :titleWidth="defaultTitleWidth" label="设备编号" :cont="detailInfo.deviceSn || '--'" />
          <ItemLine :titleWidth="defaultTitleWidth" label="制造厂商" :cont="detailInfo.manufacturerName || '--'" />
          <ItemLine :titleWidth="defaultTitleWidth" label="设备类型" :cont="detailInfo.productName || '--'" />
          <ItemLine
            :titleWidth="defaultTitleWidth"
            label="保质期"
            :cont="detailInfo.shelfLifeYear ? `${detailInfo.shelfLifeYear}年` : '--'"
          />
          <ItemLine
            :titleWidth="defaultTitleWidth"
            label="报废年限"
            :cont="detailInfo.scrapLifeYear ? `${detailInfo.scrapLifeYear}年` : '--'"
          />
          <!-- 图片 -->
          <ImageItemLine
            :isUrls="false"
            :imageMarginLeft="defaultTitleWidth"
            :titleWidth="defaultTitleWidth"
            label="照片"
            :urls="deviceFileList"
          />
        </div>
      </div>

      <!-- 安装信息 -->
      <div class="detail-container">
        <div class="detail-title-box fbc">
          <p class="detail-title">安装信息</p>
        </div>
        <div class="info-content">
          <ItemLine
            :titleWidth="defaultTitleWidth"
            label="安装区域"
            :cont="deviceInstallationInfo.installationArea || '--'"
          />
          <ItemLine
            :titleWidth="defaultTitleWidth"
            label="安装位置"
            :cont="deviceInstallationInfo.installationLocation || '--'"
          />
          <ItemLine
            :titleWidth="defaultTitleWidth"
            label="安装时间"
            :cont="
              deviceInstallationInfo.installationTime
                ? dayjs(+deviceInstallationInfo.installationTime).format('YYYY-MM-DD HH:mm:ss')
                : '--'
            "
          />
          <ItemLine
            :titleWidth="defaultTitleWidth"
            label="安装工程商"
            :cont="deviceInstallationInfo.installationEngineer || '--'"
          />
          <ItemLine :titleWidth="defaultTitleWidth" label="安装人员" :cont="deviceInstallationInfo.installer || '--'" />
          <ItemLine
            :titleWidth="defaultTitleWidth"
            label="验收人员"
            :cont="deviceInstallationInfo.acceptancePersonnel || '--'"
          />
        </div>
      </div>

      <!-- 联网信息 -->
      <div class="detail-container">
        <div class="detail-title-box fbc">
          <p class="detail-title">联网信息</p>
        </div>
        <div class="info-content">
          <ItemLine :titleWidth="defaultTitleWidth" label="IP" :cont="deviceInstallationInfo.ip || '--'" />
          <ItemLine :titleWidth="defaultTitleWidth" label="MAC" :cont="deviceInstallationInfo.mac || '--'" />
          <ItemLine :titleWidth="defaultTitleWidth" label="通道" :cont="deviceInstallationInfo.channel || '--'" />
          <ItemLine
            :titleWidth="defaultTitleWidth"
            label="入网方式"
            :cont="deviceInstallationInfo.networkType || '--'"
          />
        </div>
      </div>

      <!-- 所有者信息 -->
      <div class="detail-container">
        <div class="detail-title-box fbc">
          <p class="detail-title">所有者信息</p>
        </div>
        <div class="info-content">
          <ItemLine :titleWidth="defaultTitleWidth" label="所属机构" :cont="detailInfo.customerOrgName || '--'" />
          <ItemLine :titleWidth="defaultTitleWidth" label="下单机构" :cont="detailInfo.customerOrderOrgName || '--'" />
          <ItemLine :titleWidth="defaultTitleWidth" label="联系人员" :cont="detailInfo.customerContact || '--'" />
          <ItemLine :titleWidth="defaultTitleWidth" label="联系电话" :cont="detailInfo.customerContactTel || '--'" />
        </div>
      </div>

      <!-- 工程商信息 -->
      <div class="detail-container" v-if="detailInfo.engineerInfo">
        <div class="detail-title-box fbc">
          <p class="detail-title">工程商信息</p>
        </div>
        <div class="info-content">
          <ItemLine
            :titleWidth="defaultTitleWidth"
            label="工程商名称"
            :cont="detailInfo.engineerInfo.tenantName || '--'"
          />
          <ItemLine :titleWidth="defaultTitleWidth" label="所属机构" :cont="detailInfo.engineerInfo.orgName || '--'" />
          <ItemLine
            :titleWidth="defaultTitleWidth"
            label="工程师姓名"
            :cont="detailInfo.engineerInfo.engineerName || '--'"
          />
        </div>
      </div>

      <!-- 操作历史 -->
      <div class="detail-container">
        <div class="detail-title-box fbc">
          <p class="detail-title">操作历史</p>
        </div>
        <el-table v-loading="tableLoading" :data="operationList" style="width: 100%" border>
          <el-table-column prop="createTime" label="时间" min-width="150">
            <template slot-scope="scope">
              {{ scope.row.createTime | timeFormat }}
            </template>
          </el-table-column>
          <el-table-column prop="operationTypeName" label="类型" min-width="120" />
          <el-table-column prop="remark" label="备注" min-width="150" />
          <el-table-column prop="operator" label="操作人员" min-width="120" />
        </el-table>
        <!-- 分页器 -->
        <div class="pagination-container">
          <el-pagination
            @size-change="handleSizeChange"
            @current-change="handleCurrentChange"
            :current-page="pagination.currentPage"
            :page-sizes="[10, 20, 50, 100]"
            :page-size="pagination.pageSize"
            layout="total, sizes, prev, pager, next, jumper"
            :total="pagination.total"
          >
          </el-pagination>
        </div>
      </div>
    </div>
    <ModifyDeviceDialog
      :visible.sync="modifyDialogVisible"
      :device-data="detailInfo"
      @success="handleModifySuccess"
      @close="modifyDialogVisible = false"
    />
  </div>
</template>

<script>
import dayjs from 'dayjs'
import backToLastPage from '@/components/backToLastPage/index'
import ItemLine from '@/views/order/publicComponents/itemLine/index.vue'
import ImageItemLine from '@/views/order/publicComponents/itemLine/imageItemLine.vue'
import ModifyDeviceDialog from './components/ModifyDeviceDialog.vue'
import { getDeviceDetail, getDeviceLogList, deleteDevice } from '@/apis/assetManagement'
import { mapGetters } from 'vuex'
export default {
  name: 'stockLedgerDetail',
  components: {
    backToLastPage,
    ItemLine,
    ImageItemLine,
    ModifyDeviceDialog
  },
  data() {
    return {
      pageLoading: false,
      tableLoading: false,
      detailInfo: {},
      operationList: [],
      modifyDialogVisible: false,
      defaultTitleWidth: 120,
      dayjs,
      // 分页相关数据
      pagination: {
        currentPage: 1,
        pageSize: 10,
        total: 0
      }
    }
  },
  filters: {
    timeFormat(value, format = 'YYYY-MM-DD HH:mm:ss') {
      return value ? dayjs(+value).format(format) : '--'
    }
  },
  computed: {
    ...mapGetters(['hiddenSidebar']), // 金鼎页面内嵌 隐藏侧边栏

    stockNo() {
      return this.$route.query.stockNo
    },
    lastPageUrl() {
      return this.$route.query.back || '/stockLedger/stockLedger'
    },
    deviceId() {
      return this.$route.query.deviceId
    },
    tenantId() {
      return this.$route.query.tenantId
    },
    deviceInstallationInfo() {
      return this.detailInfo.deviceInstallation || this.detailInfo.deviceInstallationInfo || {}
    },
    // 设备图片列表
    deviceFileList() {
      return this.detailInfo.deviceFileList || []
    }
  },
  created() {
    this.getDeviceDetailInfo()
    this.getOperationLogs()
  },
  activated() {
    this.getDeviceDetailInfo()
    this.getOperationLogs()
  },
  methods: {
    async handleDelete() {
      try {
        await this.$confirm('确定删除该设备吗？', '提示', {
          confirmButtonText: '确定',
          cancelButtonText: '取消',
          type: 'warning'
        })
        await deleteDevice({ deviceId: this.deviceId })
        this.$message.success('删除成功')
        this.$router.push('/stockLedger/stockLedger')
      } catch (error) {
        error.errMsg && this.$message.error(error.errMsg)
      }
    },
    handleEdit() {
      this.modifyDialogVisible = true
    },
    handleModifySuccess() {
      this.getDeviceDetailInfo()
      this.getOperationLogs()
    },
    // 获取设备详情信息
    async getDeviceDetailInfo() {
      try {
        this.pageLoading = true
        const detailRes = await getDeviceDetail({ deviceId: this.deviceId, tenantId: this.tenantId })
        this.detailInfo = detailRes || {}
        this.pageLoading = false
      } catch (err) {
        this.pageLoading = false
        this.$message.error(err.message || '获取设备详情失败')
      }
    },
    // 获取操作日志
    async getOperationLogs() {
      try {
        this.tableLoading = true
        const { currentPage, pageSize } = this.pagination
        const logRes = await getDeviceLogList({
          deviceId: this.deviceId,
          tenantId: this.tenantId,
          pageNum: currentPage,
          pageSize
        })
        this.operationList = logRes.result || []
        this.pagination.total = logRes.total || 0
        this.tableLoading = false
      } catch (err) {
        this.tableLoading = false
        this.$message.error(err.message || '获取操作日志失败')
      }
    },
    // 处理页码变化
    handleCurrentChange(currentPage) {
      this.pagination.currentPage = currentPage
      this.getOperationLogs()
    },
    // 处理每页条数变化
    handleSizeChange(pageSize) {
      this.pagination.pageSize = pageSize
      this.pagination.currentPage = 1
      this.getOperationLogs()
    }
  }
}
</script>

<style scoped lang="scss">
.stock-detail-page {
  padding: 0 20px 20px;
  height: calc(100vh - 56px);
  overflow-y: auto;

  .header-card {
    margin-top: 18px;
    background: #ffffff;
    box-shadow: 0px 2px 10px 0px rgba(12, 31, 80, 0.08);
    border-radius: 4px;
    padding: 20px;
    display: flex;
    justify-content: space-between;
    align-items: center;

    .device-info {
      display: flex;
      align-items: center;
      gap: 24px;

      .device-base {
        .device-main {
          .device-name {
            font-size: 20px;
            font-weight: 600;
            color: #1f2329;
            line-height: 28px;
          }
        }
      }

      .device-status {
        .status-text {
          padding: 2px 12px;
          background: #f0f7ff;
          border: 1px solid #a3d0fd;
          border-radius: 2px;
          font-size: 12px;
          color: #317dff;
          line-height: 20px;
          font-weight: 400;
        }
      }

      .divider {
        width: 1px;
        height: 32px;
        background: #e6eaef;
        margin: 0 8px;
      }

      .device-detail {
        display: flex;
        gap: 48px;

        .detail-item {
          .detail-label {
            font-size: 13px;
            color: #86909c;
            line-height: 20px;
            margin-bottom: 4px;
          }

          .detail-value {
            font-size: 15px;
            color: #1f2329;
            line-height: 22px;
            font-weight: 500;
          }
        }
      }
    }

    .operation-btns {
      .edit-btn {
        margin-right: 12px;
        background: #ecf5ff;
        border-color: #d9ecff;
        color: #409eff;
        padding: 9px 20px;
        font-weight: 500;
        transition: all 0.3s;

        &:hover {
          background: #409eff;
          border-color: #409eff;
          color: #fff;
        }
      }

      .delete-btn {
        background: #fef0f0;
        border-color: #fde2e2;
        color: #f56c6c;
        padding: 9px 20px;
        font-weight: 500;
        transition: all 0.3s;

        &:hover {
          background: #f56c6c;
          border-color: #f56c6c;
          color: #fff;
        }
      }
    }
  }

  .detail-container {
    margin-top: 24px;
    background: #ffffff;
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
    border-radius: 8px;
    padding-bottom: 24px;
    transition: all 0.3s ease;

    &:hover {
      box-shadow: 0 6px 16px rgba(0, 0, 0, 0.08);
      transform: translateY(-2px);
    }

    .detail-title-box {
      padding: 24px 0;
      margin: 0 24px;
      padding-left: 12px;
      border-bottom: 1px solid #ebeef5;

      .detail-title {
        min-width: 72px;
        height: 25px;
        font-weight: 600;
        font-size: 18px;
        color: #303133;
        line-height: 25px;
        text-align: left;
        font-style: normal;
        position: relative;

        &::after {
          position: absolute;
          top: 4px;
          left: -12px;
          content: '';
          width: 4px;
          height: 18px;
          background: linear-gradient(180deg, #409eff 0%, #79bbff 100%);
          border-radius: 2px;
        }
      }
    }

    .info-content {
      padding: 24px;

      /deep/ .item-line {
        margin-bottom: 16px;

        &:last-child {
          margin-bottom: 0;
        }

        .label {
          color: #606266;
          font-size: 14px;
          line-height: 1.5;
        }

        .content {
          color: #303133;
          font-size: 14px;
          line-height: 1.5;
        }
      }
    }

    /deep/ .el-table {
      margin: 0 24px;
      width: calc(100% - 48px) !important;

      th {
        background-color: #f5f7fa;
        color: #606266;
        font-weight: 500;
        padding: 12px 0;
      }

      td {
        padding: 12px 0;
        color: #606266;
      }
    }

    .pagination-container {
      padding: 20px 24px 0;
      margin-top: 20px;
      text-align: right;
    }
  }
}
</style>
