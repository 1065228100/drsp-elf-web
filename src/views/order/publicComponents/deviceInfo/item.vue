<template>
  <div class="deviceInfo-item-container">
    <ItemLine label="设备名称" :cont="dataObj.deviceName || '-'"></ItemLine>
    <ItemLine label="设备型号" :cont="dataObj.specification || '-'"></ItemLine>
    <ItemLine label="设备类型" :cont="dataObj.productName || '-'"></ItemLine>
    <ItemLine label="设备序列号" :cont="dataObj.deviceSn || '-'"></ItemLine>
    <ItemLine label="设备厂商" :cont="dataObj.manufacturerName || '-'"></ItemLine>
    <ItemLine label="安装地址" :cont="getAddress(dataObj) || '-'"></ItemLine>
  </div>
</template>

<script>
import ItemLine from '@/views/order/publicComponents/itemLine/index.vue'
export default {
  components: {
    ItemLine
  },
  props: {
    dataObj: {
      type: Object,
      default: () => {
        return {}
      }
    }
  },
  methods: {
    getAddress({ installationArea = '', installationLocation = '' } = {}) {
      return [installationArea, installationLocation].filter(Boolean).join(' - ')
    }
  }
}
</script>

<style lang="scss" scoped>
.deviceInfo-item-container {
  display: flex;
  flex-direction: column;
  width: 100%;
  flex-shrink: 0;
  background-color: #f4f7fd;
  padding: 4px 10px 4px 10px;
  box-sizing: border-box;
  border-radius: 10px;
  margin-top: 10px;
}
</style>
