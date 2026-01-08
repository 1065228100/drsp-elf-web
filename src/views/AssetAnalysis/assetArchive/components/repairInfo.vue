<!-- 设备维修记录组件 -->
<template>
  <div class="repair-records" v-loading="loading">
    <template v-if="repairRecordList && repairRecordList.length > 0">
      <div class="repair-card" v-for="(item, index) in repairRecordList" :key="index">
        <div class="repair-title">
          <span class="repair-icon">修</span>
          <span class="repair-title-text">{{ item.creatorName || '未知' }}报修：{{ item.desc  || '故障' }}</span>
        </div>
        <div class="repair-content">
          <div class="repair-content-left">
            <ItemLine :titleWidth="defaultTitleWidth" label="维修工程师" :cont="item.engineerNames || '--'" />
            <ItemLine :titleWidth="defaultTitleWidth" label="报修时间" :cont="item.createTime ? formatTime(item.createTime) : '--'" />
            <ItemLine :titleWidth="defaultTitleWidth" label="完工时间" :cont="item.finishTime ? formatTime(item.finishTime) : '--'" />
            <ItemLine :titleWidth="defaultTitleWidth" label="维修方式" :cont="(item.deviceInfo && item.deviceInfo.operationTypeDesc) || '--'" />
            <ItemLine v-show="item.deviceInfo && item.deviceInfo.operationType === 'REPLACE'" :titleWidth="defaultTitleWidth" label="更换设备信息" customize>
              <div class="device-header">
                <div class="device-header-left">
                  <div class="device-name">{{ (item.replaceDeviceInfo && item.replaceDeviceInfo.deviceName) || '--' }}</div>
                  <div class="device-model">{{ (item.replaceDeviceInfo && item.replaceDeviceInfo.productName) || '--' }}</div>
                  <div class="device-status-container">
                    <div class="device-status" :class="statusClass(item.replaceDeviceInfo && item.replaceDeviceInfo.status)">{{ (item.replaceDeviceInfo && item.replaceDeviceInfo.statusName) || '--' }}</div>
                  </div>
                </div>
                <div class="device-header-right" v-if="item.replaceDeviceInfo && item.replaceDeviceInfo.fixedAssetNum">
                  <qrcode-vue  :value="item.replaceDeviceInfo.fixedAssetNum" class="qrcode" size="75"></qrcode-vue>
                </div>
              </div>
            </ItemLine>
          </div>
          <div class="repair-content-right">
            <ImageItemLine :titleWidth="defaultTitleWidth" :imageMarginLeft="0" label="维修前图片" :urls="item.finishInfo && item.finishInfo.repairBeforeImg || []" />
            <ImageItemLine :titleWidth="defaultTitleWidth" :imageMarginLeft="0" label="维修后图片" :urls="item.finishInfo && item.finishInfo.repairAfterImg || []" />
          </div>
        </div>
      </div>
    </template>
    <div v-else class="no-data">暂无维修记录</div>
  </div>
</template>

<script>
import ItemLine from '@/views/order/publicComponents/itemLine/index.vue'
import ImageItemLine from '@/views/order/publicComponents/itemLine/imageItemLine.vue'
import { getEquipmentDeviceRepairOrderDetailList } from '@/apis/assetManagement'
import { mapGetters } from 'vuex'
import Utils from '@/utils'
import QrcodeVue from 'qrcode.vue'

export default {
  name: 'RepairInfo',
  components: {
    ItemLine,
    ImageItemLine,
    QrcodeVue
  },
  props: {
    deviceId: {
      type: String,
      required: true
    },
    customerTenantId: {
      type: String,
      default: ''
    }
  },
  data() {
    return {
      defaultTitleWidth: 120,
      loading: false,
      repairRecordList: []
    }
  },
  computed: {
    ...mapGetters(['tenantId', 'fromJzyd'])
    
  },
  created() {
    this.getRepairRecords()
  },
  methods: {
    statusClass(status) {
      const statusMap = {
        INSTALLED: 'status-installed',
        UNINSTALL: 'status-not-installed',
        REPAIR: 'status-repairing',
        SCRAPPED: 'status-scrapped'
      }
      return statusMap[status] || 'status-unknown'
    },
    // 获取维修记录
    async getRepairRecords() {
      console.log('getRepairRecords', this.deviceId)
      if (!this.deviceId) {return}

      try {
        this.loading = true
        const params = {
          deviceId: this.deviceId
        //   tenantId: this.customerTenantId || this.tenantId,
        //   pageNum: 1,
        //   pageSize: 100 // 获取较多记录
        }
        
        const repairRes = await getEquipmentDeviceRepairOrderDetailList(params)
        // console.log('repairRes', repairRes)
        this.repairRecordList = repairRes.result || []
        // console.log('接口调用失败，使用模拟数据', error.message)
        // 接口调用失败时，构造模拟数据用于UI展示
        // this.repairRecordList = [
        //   {
        //     creatorName: '张三',
        //     desc: '摄像头故障无法使用',
        //     engineerNames: '李四, 王工',
        //     createTime: Date.now() - 7 * 24 * 60 * 60 * 1000, // 7天前
        //     finishTime: Date.now() - 6 * 24 * 60 * 60 * 1000, // 6天前
        //     deviceInfo: {
        //       operationType: 'REPLACE',
        //       operationTypeDesc: '更换设备'
        //     },
        //     finishInfo: {
        //       repairBeforeImg: [],
        //       repairAfterImg: []
        //     },
        //     replaceDeviceInfo: {
        //       deviceName: '高清监控摄像头',
        //       productName: 'HD-2000X',
        //       status: 'INSTALLED',
        //       statusName: '已安装',
        //       fixedAssetNum: 'ASSET20230001'
        //     }
        //   },
        //   {
        //     creatorName: '王五',
        //     desc: '网络连接异常',
        //     engineerNames: '赵六',
        //     createTime: Date.now() - 3 * 24 * 60 * 60 * 1000, // 3天前
        //     finishTime: Date.now() - 2.5 * 24 * 60 * 60 * 1000, // 2.5天前
        //     deviceInfo: {
        //       operationType: 'REPAIR',
        //       operationTypeDesc: '维修'
        //     },
        //     finishInfo: {
        //       repairBeforeImg: [
        //         'https://img.yzcdn.cn/vant/ipad.jpeg'
        //       ],
        //       repairAfterImg: [
        //         'https://img.yzcdn.cn/vant/apple-1.jpeg',
        //         'https://img.yzcdn.cn/vant/apple-2.jpeg'
        //       ]
        //     }
        //   },
        //   {
        //     creatorName: '刘七',
        //     desc: '电源故障',
        //     engineerNames: '孙八, 钱九',
        //     createTime: Date.now() - 15 * 24 * 60 * 60 * 1000, // 15天前
        //     finishTime: Date.now() - 14 * 24 * 60 * 60 * 1000, // 14天前
        //     deviceInfo: {
        //       operationType: 'REPLACE',
        //       operationTypeDesc: '更换配件'
        //     },
        //     finishInfo: {
        //       repairBeforeImg: [],
        //       repairAfterImg: [
        //         'https://img.yzcdn.cn/vant/cat.jpeg'
        //       ]
        //     },
        //     replaceDeviceInfo: {
        //       deviceName: '电源适配器',
        //       productName: 'PWR-500W',
        //       status: 'INSTALLED',
        //       statusName: '已安装',
        //       fixedAssetNum: 'ASSET20230045'
        //     }
        //   },
        //   {
        //     creatorName: '周十',
        //     desc: '显示屏闪烁',
        //     engineerNames: '吴十一',
        //     createTime: Date.now() - 30 * 24 * 60 * 60 * 1000, // 30天前
        //     finishTime: Date.now() - 29 * 24 * 60 * 60 * 1000, // 29天前
        //     deviceInfo: {
        //       operationType: 'REPAIR',
        //       operationTypeDesc: '软件调试'
        //     },
        //     finishInfo: {
        //       repairBeforeImg: [
        //         'https://img.yzcdn.cn/vant/sand.jpeg'
        //       ],
        //       repairAfterImg: [
        //         'https://img.yzcdn.cn/vant/tree.jpeg'
        //       ]
        //     }
        //   }
        // ]
        this.loading = false
      } catch (err) {
        this.loading = false
        console.log('获取维修记录失败', err.message)
        this.$message.error(err.message || '获取维修记录失败')
      }
    },
    // 格式化时间
    formatTime(val) {
      return (val && Utils.timeFormat(val, 'YYYY-MM-DD HH:mm')) || ''
    },
    // 获取设备名称
    getEquipmentName(equip) {
      return equip && typeof equip === 'object' && 'equipmentName' in equip ? equip.equipmentName : '未知设备'
    },
    // 获取设备数量
    getEquipmentNum(equip) {
      return equip && typeof equip === 'object' && 'num' in equip ? equip.num : 0
    },
    // 获取设备单位
    getEquipmentUnit(equip) {
      return equip && typeof equip === 'object' && 'unit' in equip ? equip.unit : '个'
    }
  }
}
</script>

<style lang="scss" scoped>
.repair-records {
  max-height: 500px;
  overflow-y: auto;
//   padding: 16px;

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

  .repair-card {
    background: #fff;
    border-radius: 8px;
    box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.05);
    margin-bottom: 16px;
    border: 1px solid #e5e5e5;
    transition: all 0.3s ease;

    &:hover {
      box-shadow: 0 4px 16px 0 rgba(0, 0, 0, 0.1);
    }

    .repair-title {
      padding: 12px 16px;
      border-bottom: 1px solid #ebeef5;
      display: flex;
      align-items: center;

      .repair-icon {
        width: 24px;
        height: 24px;
        background: linear-gradient(180deg, #67c23a 0%, #95d475 100%);
        color: #fff;
        border-radius: 50%;
        font-size: 14px;
        display: flex;
        align-items: center;
        justify-content: center;
        margin-right: 8px;
      }

      .repair-title-text {
        font-size: 16px;
        font-weight: 600;
        color: #303133;
      }
    }

    .repair-content {
      padding: 16px;
      display: flex;
      flex-wrap: wrap;
      gap: 16px;
      
      .repair-content-left {
        flex: 1;
        min-width: 300px;
      }
      
      .repair-content-right {
        flex: 1;
        min-width: 300px;
      }

      /deep/ .item-line {
        margin-bottom: 16px;

        .label {
          color: #606266;
          font-size: 14px;
          line-height: 1.5;
          min-width: 100px;
        }

        .content {
          color: #303133;
          font-size: 14px;
          line-height: 1.5;
        }
      }

      .replace-info {
        .replace-title {
          font-size: 14px;
          color: #606266;
          margin-bottom: 8px;
        }

        .replace-content {
          display: flex;
          flex-wrap: wrap;
          gap: 8px;

          .replace-item {
            background: #f5f7fa;
            padding: 4px 8px;
            border-radius: 4px;
            font-size: 14px;
            color: #303133;
          }
        }
      }

      .no-replace {
        color: #909399;
        font-size: 14px;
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
    font-size: 14px;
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

@media screen and (max-width: 768px) {
  .repair-content {
    flex-direction: column;
    
    .repair-content-left,
    .repair-content-right {
      width: 100%;
    }
  }
}
</style>
