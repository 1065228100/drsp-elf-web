<!-- 设备卡片组件 -->
<template>
  <div class="device-card" @click="handleCardClick">
    <div class="device-header">
      <div class="device-header-left">
        <div class="device-name">{{ device.deviceName || '--' }}</div>
        <div class="device-model">{{ device.productName || '--' }}</div>
        <div class="device-status-container">
          <div class="device-status" :class="statusClass">{{ device.statusName }}</div>
          <div v-if="device.repairCount" class="device-repair-count">维修{{ device.repairCount }}次</div>
        </div>
      </div>
      <div class="device-header-right">
        <qrcode-vue v-if="device.fixedAssetNum" :value="device.fixedAssetNum" class="qrcode" size="75"></qrcode-vue>
        <div v-else class="no-asset-code">暂未关联资产编码</div>
      </div>
    </div>
    <div class="device-info">
      <div class="info-item">
        <div class="info-label">所属机构：</div>
        <div class="info-value">{{ device.customerOrgNameList || '--' }}</div>
      </div>
      <div class="info-item">
        <div class="info-label">安装位置：</div>
        <div class="info-value">{{ device.installationLocation || '--' }}</div>
      </div>
      <div class="info-item">
        <div class="info-label">动态：</div>
        <div class="info-value">{{ (device.lastDeviceOperationLog && device.lastDeviceOperationLog.categoryName) || '--' }}</div>
      </div>
      <div class="info-item">
        <div class="info-label">更新时间：</div>
        <div class="info-value">{{ device.createTime || '--' }}</div>
      </div>
    </div>
    <div class="device-actions">
      <el-button style="width: 100%; height: 34px" size="mini" type="primary" @click.stop="handleViewDetails">查看详情</el-button>
    </div>
  </div>
</template>

<script>
import QrcodeVue from 'qrcode.vue'


export default {
  name: 'DeviceCard',
  components: {
    QrcodeVue
  },
  props: {
    device: {
      type: Object,
      required: true
    }
  },
  computed: {
    statusClass() {
      const statusMap = {
        INSTALLED: 'status-installed',
        UNINSTALL: 'status-not-installed',
        REPAIR: 'status-repairing',
        SCRAPPED: 'status-scrapped'
      }
      return statusMap[this.device.status] || 'status-unknown'
    },
    statusText() {
      const statusMap = {
        INSTALLED: '已安装',
        UNINSTALL: '未安装',
        REPAIR: '维修中',
        SCRAPPED: '已报废'
      }
      return statusMap[this.device.status] || '未知状态'
    }
    // qrcodeValue() {
    //   // 优先使用fixedAssetNum，如果没有则使用deviceSn或deviceId
    //   return this.device.fixedAssetNum 
    // }
  },
  methods: {
    // formatTime(time) {
    //   if (!time) { return '-' }
    //   return dayjs(+time).format('YYYY-MM-DD')
    // },
    handleCardClick() {
      // 卡片点击事件，可以在这里添加更多逻辑
    },
    handleViewDetails() {
      this.$emit('view-details', this.device)
    }
  }
}
</script>

<style lang="scss" scoped>
.device-card {
  display: flex;
  flex-direction: column;
  background: #ffffff;
  border-radius: 8px;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
  padding: 16px;
  position: relative;
  transition: all 0.3s ease;
  cursor: pointer;

  &:hover {
    transform: translateY(-5px);
    box-shadow: 0 5px 15px rgba(0, 0, 0, 0.15);
  }

  .device-header {
    
    margin-bottom: 10px;
    // padding-right: 70px; //  为状态标签留出空间
    display: flex;
    justify-content: space-between;
    // align-items: center;

    .device-header-left {
      display: flex;
      flex-direction: column;
      width: 100%; // 确保左侧区域占满可用空间
    }

    .device-header-right {
      margin-left: 16px;
      // width: 80px;
      // height: 80px;
      display: flex;
      justify-content: center;
      align-items: center;
      
      .no-asset-code {
        width: 75px;
        height: 75px;
        display: flex;
        justify-content: center;
        align-items: center;
        background-color: #f5f7fa;
        border-radius: 4px;
        color: #909399;
        font-size: 12px;
        text-align: center;
        line-height: 1.2;
        padding: 5px;
      }
      
      // .qrcode {
      //   margin-right: 10px;
      // }
    }

    .device-name {
      font-size: 18px;
      font-weight: bold;
      color: #303133;
      margin-bottom: 8px;
      max-width: 240px;
      display: -webkit-box;
      -webkit-line-clamp: 3;
      -webkit-box-orient: vertical;
      overflow: hidden;
      text-overflow: ellipsis;
      word-break: break-all;
      line-height: 1.4;
    }

    .device-model {
      font-size: 14px;
      color: #606266;
      margin-bottom: 8px;
      max-width: 240px;
      display: -webkit-box;
      -webkit-line-clamp: 3;
      -webkit-box-orient: vertical;
      overflow: hidden;
      text-overflow: ellipsis;
      word-break: break-all;
      line-height: 1.4;
    }
    
    .device-status-container {
      display: flex;
      align-items: center;
      gap: 8px;
    }
    
    .device-status {
      padding: 4px 6px;
      font-size: 12px;
      color: #fff;
      border-radius: 8px;
      display: inline-flex; // 改为 inline-flex
      align-items: center;
      justify-content: center;
      width: fit-content; // 根据内容自适应宽度
      min-width: 60px; // 设置最小宽度保证美观

      &.status-installed {
        background-color: #67c23a;
      }

      &.status-not-installed {
        background-color: #909399;
      }

      &.status-repairing {
        background-color: #e6a23c;
      }

      &.status-scrapped {
        background-color: #f56c6c;
      }

      &.status-unknown {
        background-color: #909399;
      }
    }
    
    .device-repair-count {
      padding: 4px 6px;
      font-size: 12px;
      color: #fff;
      border-radius: 8px;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: fit-content;
      min-width: 60px;
      background-color: #409EFF; // 使用蓝色作为维修次数的背景色
    }
  }

  .device-info {
    display: flex;
    flex-direction: column;
    // flex-wrap: wrap;
    margin-bottom: 10px;
    flex: 1;

    .info-item {
      display: flex;
      align-items: flex-start;
      margin-bottom: 6px;
      // justify-content: space-between;
      .info-label {
        width: 70px;
        text-align: right;
        font-size: 13px;
        color: #909399;
      }

      .info-value {
        flex: 1;
        font-size: 14px;
        color: #606266;
        display: -webkit-box;
        -webkit-line-clamp: 3;
        -webkit-box-orient: vertical;
        overflow: hidden;
        text-overflow: ellipsis;
        word-break: break-all;
        line-height: 1.4;
      }
    }
  }

  .device-actions {
    display: flex;
    justify-content: center;
    align-items: center;
    padding-top: 16px;
    border-top: 1px solid #e0e0e0;
  }
}
</style> 