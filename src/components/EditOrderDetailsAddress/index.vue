<!-- 工单详情编辑地址 -->
<template>
  <el-dialog
    custom-class="contentSettingDialog"
    title="提示"
    :visible.sync="dialogVisible"
    width="1000px"
    :before-close="handleClose"
  >
    <div class="bind-map-address-component">
      <el-form @submit.native.prevent ref="mapFormRef" label-width="80px" onsubmit="return false;">
        <!-- <el-form-item label="限制地址" v-if="fullAddressName">{{ fullAddressName }} </el-form-item> -->
        <el-form-item label="请选择">
          <div class="map-container-back">
            <div id="mapContainer" class="map-container"></div>
            <div class="input-container">
              <el-input size="small" type="text" id="mapInput" v-model="searchKey" class="map-input" autocomplete="off">
                <i slot="prefix" class="iconfont icondizhi1" />
              </el-input>
              <!--            <el-button icon="el-icon-search" type="primary" size="small" />-->
            </div>
          </div>
        </el-form-item>
        <el-form-item label="已选地址">
          <span>{{ markerInfo && markerInfo.fullAddress }}</span>
        </el-form-item>
        <el-form-item label="经纬度">
          <div v-if="markerInfo && markerInfo.location">
            <span>{{ markerInfo.location.lng }}, {{ markerInfo.location.lat }}</span>
          </div>
        </el-form-item>
      </el-form>
    </div>
    <div slot="footer" class="dialog-footer">
      <el-button @click="handleClose" size="small">取消</el-button>
      <el-button type="primary" @click="confirmMapAddress" size="small">确定</el-button>
    </div>
  </el-dialog>
</template>

<script>
import { asyncMapContent } from '@/utils/map'
import ApiOrder from '@/apis/order'
export default {
  name: 'EditOrderDetailsAddress',
  props: {
    areaCode: { type: String | Number },
    areaList: { type: Array, default: () => [] },
    dialogVisible: {
      type: Boolean,
      default: false
    },
    orderNo: {
      type: String,
      default: ''
    },
    pointInfo: {
      type: Object,
      default: () => {}
    }
  },
  data() {
    return {
      searchKey: '',
      AMapContent: null,
      map: null,
      geocoder: null,
      infoWindow: null,
      infoInitWindow: null,
      initMarke: null,
      placeSearch: null,
      autocomplete: null,
      markerInfo: null
    }
  },
  computed: {
    code() {
      return this.areaCode && this.areaCode.slice(0, 6)
    }
    // fullAddressName() {
    //   return this.areaList.map((item) => item.areaName).join(' ')
    // }
  },
  created() {
    this.markerInfo = this.pointInfo
  },
  mounted() {
    this.initMap()
  },
  beforeDestroy() {
    // this.autocomplete.clear()
    const dom = document.querySelector('.amap-sug-result')
    if (dom && dom.parentNode) {dom.parentNode.removeChild(dom)}
  },
  methods: {
    async confirmMapAddress() {
      try {
        const pointInfo = {
          fullAddress: this.markerInfo.fullAddress,
          location: this.markerInfo.location
        }
        await ApiOrder.orderAddressUpdateAPI({
          address: this.markerInfo.fullAddress,
          pointInfo: JSON.stringify(pointInfo),
          orderNo: this.orderNo
        })
        this.$message.success('修改成功')
        this.$emit('success', JSON.stringify(pointInfo))
        this.handleClose()
      } catch (error) {
        error.errMsg && this.$message.error(error.errMsg)
      }
    },
    enterKey(e) {
      e.stopPropagation()
    },
    isSameCode(address) {
      if (!this.code) {
        return true
      }
      const areaCode = address.adcode
      const cityCode = areaCode.slice(0, 4) + '00'
      const provinceCode = areaCode.slice(0, 2) + '0000'
      return this.code === areaCode || this.code === cityCode || this.code === provinceCode
    },
    initMap() {
      asyncMapContent().then((AMap) => {
        // const map = new AMap.Map('mapContainer', {
        //   resizeEnable: true,
        //   keyboardEnable: false,
        //   city: this.code,
        //   citylimit: true,
        //   center:[lng, lat],
        //   zoom: 15
        // })
        // this.map = map

        // 创建初始标记点
        if (this.markerInfo && this.markerInfo.location) {
          const location = this.markerInfo.location
          const [lng, lat] = [location.lng, location.lat]
          let s = '<b>位置：' + this.markerInfo.fullAddress + '</b><br/>' + `经纬度: ${lng} , ${lat}`
          const position = [lng, lat]
          const map = new AMap.Map('mapContainer', {
            resizeEnable: true,
            keyboardEnable: false,
            center: position,
            zoom: 15
          })
          this.map = map
          this.initMarke = new AMap.Marker({
            position: position, // 标记点坐标
            map: map // 关联地图对象
          })
          // 设置地图中心为标记点位置
          map.setCenter(this.initMarke.getPosition())
          // 打开信息窗口
          this.infoInitWindow = new AMap.InfoWindow({
            autoMove: true,
            offset: { x: 0, y: -30 }
          })
          this.infoInitWindow.setContent(s)
          this.infoInitWindow.open(map, this.initMarke.getPosition())
          //自动调整地图视野，使得标记点可见
          this.map.setFitView()
        } else {
          const map = new AMap.Map('mapContainer', {
            resizeEnable: true,
            keyboardEnable: false,
            city: this.code,
            citylimit: true,
            zoom: 15
          })
          this.map = map
          //   map.setCity(this.areaList[2].areaName, function (e) {
          //     map.setZoom(15)
          //   })
        }
        this.AMapContent = AMap
        this.initMapPlugin()
      })
    },
    initMapPlugin() {
      this.AMapContent.plugin(['AMap.Autocomplete', 'AMap.PlaceSearch', 'AMap.Geocoder', 'AMap.ToolBar'], () => {
        const toolbar = new this.AMapContent.ToolBar()
        this.map.addControl(toolbar)
        const autoOptions = {
          datatype: 'poi',
          citylimit: true,
          city: this.code, //城市，默认全国
          input: 'mapInput' //使用联想输入的input的id
        }
        this.autocomplete = new this.AMapContent.Autocomplete(autoOptions)
        this.placeSearch = new this.AMapContent.PlaceSearch({
          city: this.code,
          map: this.map,
          pageSize: 1,
          autoFitView: true
        })
        this.infoWindow = new this.AMapContent.InfoWindow({
          autoMove: true,
          offset: { x: 0, y: -30 }
        })
        this.geocoder = new this.AMapContent.Geocoder({
          city: this.code
        })
        this.initMapEvent()
      })
    },
    initMapEvent() {
      this.map.on('click', (e) => {
        const lgnlatInfo = e.lnglat
        const lnglat = [lgnlatInfo.lng, lgnlatInfo.lat]
        this.geocoder.getAddress(lnglat, (status, result) => {
          if (status === 'complete' && result.info === 'OK') {
            if (result.regeocode && this.isSameCode(result.regeocode.addressComponent)) {
              const fullAddress = result.regeocode.formattedAddress
              this.setMarkerPoint(this.createPointContent(result.regeocode, lgnlatInfo), fullAddress, lgnlatInfo)
            } else {
              this.$message.info('所选地址不在区域内')
            }
          }
        })
      })
      this.AMapContent.event.addListener(this.autocomplete, 'select', (e) => {
        this.placeSearch.setCity(e.poi.adcode)
        this.placeSearch.getDetails(e.poi.id, (status, result) => {
          if (status === 'complete' && result.info === 'OK') {
            if (e.poi && this.isSameCode(e.poi)) {
              const poi = e.poi
              const fullAddress = `${poi.district}${poi.address}${poi.name}`
              this.setMarkerPoint(this.createContent(poi), fullAddress, poi.location)
            } else {
              this.$message.info('所选地址不在区域内')
            }
          }
        })
        // this.placeSearch.getDetails(e.poi.id, (status, result) => {
        //   if (status === 'complete' && result.info === 'OK') {
        //     const poiArr = result.poiList.pois
        //     //添加marker
        //     if (poiArr.length && this.isSameCode(poiArr[0])) {
        //       const poi = poiArr[0]
        //       const fullAddress = `${poi.pname}${poi.cityname}${poi.adname}${poi.address}${poi.name}`
        //       this.setMarkerPoint(this.createContent(poi), fullAddress, poi.location)
        //     } else {
        //       this.$message.info('所选地址不在区域内')
        //     }
        //   }
        // })
      })
    },
    setMarkerPoint(content, fullAddress, location) {
      // 关闭初始信息窗口
      if (this.infoInitWindow) {this.infoInitWindow.close()}
      // 将初始标记从地图上移除
      if (this.initMarke) {this.initMarke.setMap(null)}

      if (this.markerInfo && this.markerInfo.marker) {
        this.map.remove(this.markerInfo.marker)
        this.markerInfo = null
      }
      const marker = new this.AMapContent.Marker({
        map: this.map,
        position: location
      })
      marker.on('click', () => {
        this.infoWindow.open(this.map, marker.getPosition())
      })
      this.markerInfo = { marker, fullAddress, location }
      this.map.setCenter(marker.getPosition())
      this.infoWindow.setContent(content)
      this.infoWindow.open(this.map, marker.getPosition())
    },
    createPointContent(addrss, lnglat) {
      const s = []
      s.push('<b>位置：' + addrss.addressComponent.township + addrss.addressComponent.street + '</b>')
      s.push('具体地址：' + addrss.formattedAddress)
      // s.push(`经纬度: ${lnglat.lng} , ${lnglat.lat}`)
      return s.join('<br>')
    },
    createContent(poi) {
      //信息窗体内容
      const s = []
      s.push('<b>名称：' + poi.name + '</b>')
      s.push('地址：' + poi.address)
      // s.push('类型：' + poi.type)
      // s.push(`经纬度: ${poi.location.lng} , ${poi.location.lat}`)
      return s.join('<br>')
    },
    handleClose() {
      this.$emit('update:dialogVisible', false)
    }
  }
}
</script>

<style scoped lang="scss">
.map-container-back {
  position: relative;

  .input-container {
    background-color: #fff;
    padding: 5px 10px;
    position: absolute;
    z-index: 150;
    top: 10px;
    left: 20px;
    display: flex;
    align-items: center;

    .map-input {
      margin-right: 10px;
      background-color: #fff;
      border: none;
      height: 38px;
      width: 240px;

      &:-internal-autofill-selected {
        background-color: #fff !important;
      }
    }
  }
}

.map-container {
  height: 600px;
}
</style>
