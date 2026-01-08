<!-- 设备详情弹窗 -->
<template>
  <el-dialog
    :title="`设备详情-${detailInfo.deviceName}`"
    :visible.sync="dialogVisible"
    width="1000px"
    :before-close="handleClose"
    :close-on-click-modal="false"
    custom-class="contentSettingDialog device-detail-dialog"
    append-to-body
  >
    <div v-loading="loading" class="dialog-content">
      <el-tabs v-model="activeTab" type="card">
        <!-- 设备信息 Tab -->
        <el-tab-pane label="设备信息" name="deviceInfo">
          <!-- 设备信息网格布局 -->
          <div class="detail-grid" v-if="dialogVisible">
            <!-- 基本信息 -->
            <div class="detail-container">
              <div class="detail-title-box">
                <p class="detail-title">基本信息</p>
              </div>
              <div class="info-content">
                <ItemLine :titleWidth="defaultTitleWidth" label="设备编号" :cont="detailInfo.deviceSn || '--'" />
                <ItemLine :titleWidth="defaultTitleWidth" label="设备名称" :cont="detailInfo.deviceName || '--'" />
                <ItemLine :titleWidth="defaultTitleWidth" label="型号规格" :cont="detailInfo.specification || '--'" />
                <ItemLine
                  :titleWidth="defaultTitleWidth"
                  label="固定资产编号"
                  :cont="detailInfo.fixedAssetNum || '--'"
                />
                <ItemLine
                  :titleWidth="defaultTitleWidth"
                  label="制造厂商"
                  :cont="detailInfo.manufacturerName || '--'"
                />
                <ItemLine :titleWidth="defaultTitleWidth" label="设备类型" :cont="detailInfo.productName || '--'" />
                <ItemLine
                  :titleWidth="defaultTitleWidth"
                  label="报废到期"
                  :cont="detailInfo.scrapLifeDateStr || '--'"
                />
                <ItemLine
                  :titleWidth="defaultTitleWidth"
                  label="保修到期"
                  :cont="detailInfo.shelfLifeDateStr || '--'"
                />
                <!-- 图片 -->
                <ImageItemLine
                  :isUrls="false"
                  :imageMarginLeft="defaultTitleWidth"
                  :titleWidth="defaultTitleWidth"
                  label="照片"
                  :urls="detailInfo.deviceFileList || []"
                />
              </div>
            </div>

            <!-- 安装信息 -->
            <div class="detail-container">
              <div class="detail-title-box">
                <p class="detail-title">安装信息</p>
              </div>
              <div class="info-content">
                <ItemLine
                  :titleWidth="defaultTitleWidth"
                  label="安装区域"
                  :cont="detailInfo.installationArea || '--'"
                />
                <ItemLine
                  :titleWidth="defaultTitleWidth"
                  label="安装位置"
                  :cont="detailInfo.installationLocation || '--'"
                />
                <ItemLine
                  :titleWidth="defaultTitleWidth"
                  label="安装时间"
                  :cont="detailInfo.installationTimeStr || '--'"
                />
                <ItemLine
                  :titleWidth="defaultTitleWidth"
                  label="安装工程商"
                  :cont="detailInfo.installationEngineer || '--'"
                />
                <ItemLine :titleWidth="defaultTitleWidth" label="安装人员" :cont="detailInfo.installer || '--'" />
                <ItemLine
                  :titleWidth="defaultTitleWidth"
                  label="验收人员"
                  :cont="detailInfo.acceptancePersonnel || '--'"
                />
              </div>
            </div>

            <!-- 所有者信息 -->
            <div class="detail-container">
              <div class="detail-title-box">
                <p class="detail-title">所有者信息</p>
              </div>
              <div class="info-content">
                <ItemLine :titleWidth="defaultTitleWidth" label="所属机构" :cont="detailInfo.customerOrgName || '--'" />
                <ItemLine
                  :titleWidth="defaultTitleWidth"
                  label="下单机构"
                  :cont="detailInfo.customerOrderOrgName || '--'"
                />
                <ItemLine :titleWidth="defaultTitleWidth" label="联系人员" :cont="detailInfo.customerContact || '--'" />
                <ItemLine
                  :titleWidth="defaultTitleWidth"
                  label="联系电话"
                  :cont="detailInfo.customerContactTel || '--'"
                />
              </div>
            </div>

            <!-- 联网信息 -->
            <div class="detail-container">
              <div class="detail-title-box">
                <p class="detail-title">联网信息</p>
              </div>
              <div class="info-content">
                <ItemLine :titleWidth="defaultTitleWidth" label="IP" :cont="detailInfo.ip || '--'" />
                <ItemLine :titleWidth="defaultTitleWidth" label="MAC" :cont="detailInfo.mac || '--'" />
                <ItemLine :titleWidth="defaultTitleWidth" label="通道" :cont="detailInfo.channel || '--'" />
                <ItemLine :titleWidth="defaultTitleWidth" label="入网方式" :cont="detailInfo.networkType || '--'" />
              </div>
            </div>
          </div>
        </el-tab-pane>

        <!-- 维修记录 Tab -->
        <el-tab-pane label="维修记录" name="repairRecords">
          <RepairInfo v-if="dialogVisible" :deviceId="deviceId" :customerTenantId="customerTenantId" />
        </el-tab-pane>

        <!-- 操作历史 Tab -->
        <el-tab-pane label="流程跟踪" name="operationHistory">
          <div class="operation-history" v-loading="tableLoading" v-if="dialogVisible">
            <template v-if="operationList && operationList.length > 0">
              <div class="flow--container" v-for="(item, index) in operationList" :key="index">
                <div class="flowTime">{{ formatTime(item.createTime) || '未知时间' }}</div>
                <div class="circle">
                  <img
                    :class="isEnd(index) ? 'now' : 'before'"
                    :src="require(`@/assets/imgs/flow/${isEnd(index) ? 'now' : 'before'}.png`)"
                  />
                  <div class="startLine" v-if="index !== 0"></div>
                  <div class="endLine" v-if="!isEnd(index)"></div>
                </div>
                <div class="firstName" :class="getNameColor()">
                  {{ getOperationTypeFirstChar(item.operationTypeName) }}
                </div>
                <div class="flowInfo">
                  <div class="flowName">
                    <span>{{ item.operationTypeName || '--' }}</span>
                  </div>
                  <div class="userName">{{ item.operator || '--' }}</div>
                  <div class="remark">操作类型：{{ item.categoryName || '--' }}</div>
                  <div class="remark">备注：{{ item.remark || '--' }}</div>
                </div>
              </div>
            </template>
            <div v-else class="no-data">暂无操作历史</div>
          </div>
        </el-tab-pane>
      </el-tabs>
    </div>
  </el-dialog>
</template>

<script>
import dayjs from 'dayjs'
import ItemLine from '@/views/order/publicComponents/itemLine/index.vue'
import ImageItemLine from '@/views/order/publicComponents/itemLine/imageItemLine.vue'
import { getDeviceDetail, getDeviceLogList } from '@/apis/assetManagement'
import { mapGetters } from 'vuex'
import Utils from '@/utils'
import RepairInfo from './repairInfo.vue'

export default {
  name: 'DeviceDetailDialog',
  components: {
    ItemLine,
    ImageItemLine,
    RepairInfo
  },
  props: {
    visible: {
      type: Boolean,
      default: false
    },
    device: {
      type: Object,
      default: () => ({})
    },
    customerTenantId: {
      type: String,
      default: ''
    }
  },
  data() {
    return {
      dialogVisible: false,
      activeTab: 'deviceInfo',
      loading: false,
      tableLoading: false,
      detailInfo: {},
      operationList: [],
      defaultTitleWidth: 120,
      dayjs
    }
  },
  filters: {
    timeFormat(value, format = 'YYYY-MM-DD HH:mm:ss') {
      return value ? dayjs(+value).format(format) : '--'
    }
  },
  computed: {
    ...mapGetters(['tenantId', 'fromJzyd']),
    deviceId() {
      return this.device.deviceId
    }
    // deviceInstallationInfo() {
    //   return this.detailInfo.deviceInstallationInfo|| {}
    // },
    // // 设备图片列表
    // deviceFileList() {
    //   return this.detailInfo.deviceFileList || []
    // }
  },
  watch: {
    visible(val) {
      this.dialogVisible = val
      if (val && this.deviceId) {
        this.getDeviceDetailInfo()
        this.getOperationLogs()
      }
    }
  },
  methods: {
    handleClose() {
      this.$emit('update:visible', false)
      this.$emit('close')
    },
    // 获取设备详情信息
    async getDeviceDetailInfo() {
      try {
        this.loading = true
        const params = { deviceId: this.deviceId }

        // if (this.fromJzyd) {
        //   params.customerTenantId = this.tenantId // 客户租户ID
        //   // 如果需要服务商租户ID，可以从父组件传入
        // } else {
        //   params.tenantId = this.tenantId // 服务商租户ID
        // }

        const detailRes = await getDeviceDetail(params)
        this.detailInfo = {
          ...detailRes,
          installer: detailRes.deviceInstallationInfo && detailRes.deviceInstallationInfo.installer,
          ip: detailRes.deviceInstallationInfo && detailRes.deviceInstallationInfo.ip,
          mac: detailRes.deviceInstallationInfo && detailRes.deviceInstallationInfo.mac,
          channel: detailRes.deviceInstallationInfo && detailRes.deviceInstallationInfo.channel,
          networkType: detailRes.deviceInstallationInfo && detailRes.deviceInstallationInfo.networkType,
          acceptancePersonnel: detailRes.deviceInstallationInfo && detailRes.deviceInstallationInfo.acceptancePersonnel,
          installationEngineer:
            detailRes.deviceInstallationInfo && detailRes.deviceInstallationInfo.installationEngineer,
          installationTimeStr:
            detailRes.deviceInstallationInfo &&
            detailRes.deviceInstallationInfo.installationTime &&
            Utils.timeFormat(detailRes.deviceInstallationInfo.installationTime, 'YYYY-MM-DD HH:mm:ss'),
          installationArea: detailRes.deviceInstallationInfo && detailRes.deviceInstallationInfo.installationArea,
          installationLocation:
            detailRes.deviceInstallationInfo && detailRes.deviceInstallationInfo.installationLocation,
          scrapLifeDateStr:
            detailRes.deviceInstallationInfo &&
            detailRes.deviceInstallationInfo.scrapLifeDate &&
            Utils.timeFormat(detailRes.deviceInstallationInfo.scrapLifeDate, 'YYYY-MM-DD'),
          shelfLifeDateStr:
            detailRes.deviceInstallationInfo &&
            detailRes.deviceInstallationInfo.shelfLifeDate &&
            Utils.timeFormat(detailRes.deviceInstallationInfo.shelfLifeDate, 'YYYY-MM-DD')
        }
        this.loading = false
      } catch (err) {
        this.loading = false
        this.detailInfo = {}
        this.$message.error(err.message || '获取设备详情失败')
      }
    },
    // 获取操作日志
    async getOperationLogs() {
      try {
        this.tableLoading = true
        const params = {
          deviceId: this.deviceId,
          tenantId: this.customerTenantId || this.tenantId,
          pageNum: 1,
          pageSize: 100 // 设置一个较大的值，获取所有操作历史
        }

        // if (this.fromJzyd) {
        //   params.customerTenantId = this.tenantId // 客户租户ID
        //   // 如果需要服务商租户ID，可以从父组件传入
        // } else {
        //   params.tenantId = this.tenantId // 服务商租户ID
        // }

        const logRes = await getDeviceLogList(params)
        this.operationList = logRes.result || []
        this.tableLoading = false
      } catch (err) {
        this.tableLoading = false
        this.$message.error(err.message || '获取操作日志失败')
      }
    },
    // 格式化时间
    formatTime(val) {
      return (val && Utils.timeFormat(val, 'YYYY.MM.DD HH:mm')) || ''
    },
    // 判断是否是最后一条记录
    isEnd(index) {
      return index === this.operationList.length - 1
    },
    // 获取操作类型的第一个字符
    getOperationTypeFirstChar(typeName) {
      return typeName ? typeName.charAt(0) : ''
    },
    // 获取名称颜色类名
    getNameColor() {
      return 'nameLabel--normal'
    }
  }
}
</script>

<style lang="scss" scoped>
.device-detail-dialog {
  .dialog-content {
    padding: 0 10px;
    min-height: 646px;
  }

  // 网格布局样式
  .detail-grid {
    display: grid;
    grid-template-columns: repeat(2, 1fr); // 2列布局
    grid-template-rows: 350px 210px; // 第一行高度增加，第二行高度减少
    gap: 20px; // 网格间隙
    margin-bottom: 10px; // 底部边距

    // 响应式布局，当屏幕宽度小于768px时改为单列
    @media screen and (max-width: 768px) {
      grid-template-columns: 1fr;
      grid-template-rows: 350px 350px 210px 210px; // 调整各行高度
    }

    // 第一行的模块（基本信息和安装信息）
    > div:nth-child(1),
    > div:nth-child(2) {
      .info-content {
        padding-bottom: 20px; // 增加底部内边距
      }
    }

    // 第二行的模块（所有者信息和联网信息）
    > div:nth-child(3),
    > div:nth-child(4) {
      .info-content {
        padding: 12px 16px; // 减少内边距
      }
    }
  }

  // 维修记录样式已移至RepairInfo.vue组件中

  .detail-container {
    background: #ffffff;
    border-radius: 8px; // 增加圆角
    display: flex;
    flex-direction: column;
    height: 100%;
    overflow: hidden; // 防止内容溢出破坏布局
    box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.05); // 添加轻微阴影
    transition: all 0.3s ease; // 添加过渡效果
    border: 1px solid #e5e5e5;

    &:hover {
      box-shadow: 0 4px 16px 0 rgba(0, 0, 0, 0.1); // 鼠标悬停时增强阴影效果
    }
  }

  .detail-title-box {
    padding: 12px 16px;
    border-bottom: 1px solid #ebeef5;
    flex-shrink: 0;
    display: flex;
    justify-content: space-between;
    align-items: center;

    .detail-title {
      min-width: 72px;
      height: 25px;
      font-weight: 600;
      font-size: 16px;
      color: #303133;
      line-height: 25px;
      text-align: left;
      font-style: normal;
      position: relative;
      padding-left: 12px;

      &::before {
        position: absolute;
        top: 4px;
        left: 0;
        content: '';
        width: 4px;
        height: 18px;
        background: linear-gradient(180deg, #409eff 0%, #79bbff 100%);
        border-radius: 2px;
      }
    }

    .module-badge {
      font-size: 12px;
      padding: 2px 8px;
      border-radius: 10px;
      color: #fff;

      &.basic-info {
        background: linear-gradient(135deg, #409eff, #79bbff);
      }

      &.install-info {
        background: linear-gradient(135deg, #409eff, #79bbff);
      }

      &.owner-info {
        background: linear-gradient(135deg, #67c23a, #95d475);
      }

      &.network-info {
        background: linear-gradient(135deg, #67c23a, #95d475);
      }
    }
  }

  .info-content {
    padding: 16px;
    flex: 1;
    overflow-y: auto; // 内容超出时显示滚动条

    // 美化滚动条样式
    &::-webkit-scrollbar {
      width: 6px;
      height: 6px;
    }

    &::-webkit-scrollbar-track {
      background: #f5f5f5;
      border-radius: 3px;
    }

    &::-webkit-scrollbar-thumb {
      background: #ddd;
      border-radius: 3px;
    }

    &::-webkit-scrollbar-thumb:hover {
      background: #ccc;
    }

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

  // 图片样式优化
  /deep/ .image-item-line .image-container {
    max-height: 140px; // 增加图片容器高度，从100px调到140px
    overflow-y: auto;

    // 美化图片容器滚动条
    &::-webkit-scrollbar {
      width: 4px;
      height: 4px;
    }

    &::-webkit-scrollbar-track {
      background: #f5f5f5;
      border-radius: 2px;
    }

    &::-webkit-scrollbar-thumb {
      background: #ddd;
      border-radius: 2px;
    }
  }

  .operation-history {
    max-height: 500px;
    overflow-y: auto;
    // padding: 16px;

    // 美化滚动条
    &::-webkit-scrollbar {
      width: 6px;
      height: 6px;
    }

    &::-webkit-scrollbar-track {
      background: #f5f5f5;
      border-radius: 3px;
    }

    &::-webkit-scrollbar-thumb {
      background: #ddd;
      border-radius: 3px;
    }
  }

  // 操作历史流程样式
  .flow--container {
    padding-bottom: 24px;
    position: relative;

    .flowTime {
      width: 100px;
      font-family: PingFangSC-Regular, PingFang SC;
      font-weight: 400;
      font-size: 12px;
      color: #000000;
      line-height: 17px;
      text-align: center;
      font-style: normal;
      display: inline-block;
      vertical-align: top;
      position: relative;
      top: 5px;
    }

    .circle {
      display: inline-block;
      vertical-align: top;
      z-index: 100;

      .startLine {
        position: absolute;
        left: 124px;
        transform: translateX(-50%);
        width: 3px;
        height: 12px;
        background: #eceef2;
        top: 0px;
      }

      .endLine {
        position: absolute;
        left: 124px;
        transform: translateX(-50%);
        width: 3px;
        height: calc(100% - 12px);
        background: #eceef2;
        top: 12px;
      }
    }

    img {
      z-index: 100;

      &.now {
        width: 16px;
        height: 16px;
        margin-left: 12px;
        margin-right: 12px;
        position: relative;
        top: 5px;
      }

      &.before {
        width: 8px;
        height: 8px;
        margin-left: 16px;
        margin-right: 16px;
        position: relative;
        top: 4px;
      }
    }

    .firstName {
      width: 24px;
      height: 24px;
      font-family: PingFangSC-Regular, PingFang SC;
      font-weight: 400;
      font-size: 14px;
      color: rgba(255, 255, 255, 0.9);
      line-height: 23px;
      text-align: center;
      font-style: normal;
      border-radius: 50%;
      display: inline-block;
      vertical-align: top;
    }

    .nameLabel--normal {
      background: linear-gradient(180deg, #80afff 0%, #317dff 100%);
    }

    .nameLabel--end {
      background: linear-gradient(180deg, #d2a5f4 0%, #a76ce4 100%);
    }

    .nameLabel--end-red {
      background: linear-gradient(180deg, #f4a5a5 0%, #e46c6c 100%);
    }

    .flowInfo {
      display: inline-block;
      vertical-align: top;
      margin-left: 6px;
      width: 240px;

      .flowName {
        font-family: PingFangSC-Medium;
        font-size: 14px;
        color: rgba(0, 0, 0, 0.9);
        font-style: normal;
        margin-top: 2px;
      }

      .userName,
      .remark {
        font-family: PingFangSC-Regular, PingFang SC;
        font-weight: 400;
        font-size: 12px;
        color: rgba(0, 0, 0, 0.65);
        font-style: normal;
        margin-top: 6px;
      }
    }
  }
}
.no-data {
  text-align: center;
  color: #999;
  font-size: 18px;
  line-height: 1.5;
  padding: 20px 0;
  margin-top: 100px;
}
// .contentSettingDialog .el-dialog__body {
//   padding-top: 0;
//   padding-bottom: 0;
// }
</style>
