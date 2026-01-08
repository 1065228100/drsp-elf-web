<template>
  <el-row class="repairContainer" v-if="isShowInfo">
    <div class="repair-module-process-component detail-module">
      <div class="repairContainer-titleBox fbc">
        <p class="repairContainer-title">设备信息</p>
      </div>
      <div class="module-content">
        <div class="repair-device-bg" v-if="repairList.length != 0">
          <div class="repair-device-bg-title">维修设备</div>
          <div class="repair-device-bg-item">
            <div class="repair-device-bg-item-line" v-for="(item, index) in repairList" :key="index + item.deviceId">
              <ListItem :dataObj="item"></ListItem>
            </div>
          </div>
        </div>
        <div class="repair-device-bg" v-if="replaceList.length != 0">
          <div class="repair-device-bg-title">更换设备</div>
          <div class="repair-device-replace-bg-item">
            <div class="repair-device-bg-line" style="margin-top: 10px">
              <div class="repair-device-item">拆下设备</div>
              <div class="repair-device-item">安装设备</div>
            </div>
            <div class="repair-device-bg-line" v-for="(item, index) in replaceList" :key="index + item.deviceId">
              <div class="repair-device-item">
                <ListItem :dataObj="item"></ListItem>
              </div>
              <div class="repair-device-item">
                <ListItem :dataObj="item.replaceDeviceInfo || {}"></ListItem>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </el-row>
</template>

<script>
import ListItem from './item.vue'
export default {
  name: 'operationRepairModuleDetail',
  props: {
    deviceInfos: {
      type: Array,
      default: () => {
        return []
      }
    }
  },
  components: { ListItem },
  computed: {
    repairList() {
      return this.deviceInfos.filter((item) => item.operationType === 'REPAIR')
    },
    replaceList() {
      return this.deviceInfos.filter((item) => item.operationType === 'REPLACE')
    },
    isShowInfo() {
      return this.deviceInfos.length > 0
    }
  },
  methods: {}
}
</script>

<style scoped lang="scss">
@import '../../style/orderDetailModule';

.detail-module {
  .repairContainer-titleBox {
    padding: 0px 0px 10px 0px;
    margin: 20px 20px 0;
    padding-left: 7px;

    .repairContainer-title {
      width: 72px;
      height: 25px;
      font-weight: 600;
      font-size: 18px;
      color: rgba(0, 0, 0, 0.9);
      line-height: 25px;
      text-align: left;
      font-style: normal;
      position: relative;

      &::after {
        position: absolute;
        top: 5px;
        left: -10px;
        content: '';
        width: 4px;
        height: 16px;
        background-color: #317dff;
      }
    }
  }
}

.module-content {
  display: flex;
  flex-direction: column;
  padding: 0 !important;
  box-sizing: border-box;
  margin-left: 20px;
  .repair-device-bg-item {
    display: flex;
    flex-direction: row;
    flex-wrap: wrap;

    .repair-device-bg-item-line {
      width: 50%;
      padding-right: 20px;
      box-sizing: border-box;
    }
  }
  .repair-device-bg {
    display: flex;
    flex-direction: column;
    .repair-device-bg-title {
      font-family: PingFangSC-Bold;
      font-size: 16px;
      color: rgba(0, 0, 0, 0.9);
    }
    .repair-device-replace-bg-item {
      display: flex;
      flex-direction: column;
      width: 100%;
    }
    .repair-device-bg-line {
      display: flex;
      flex-direction: row;
      width: 100%;
      .repair-device-item {
        flex-grow: 1;
        flex-basis: 0;
        font-size: 14px;
        font-family: PingFangSC-Bold;
        padding-right: 20px;
        box-sizing: border-box;
      }
    }
  }
}
</style>
