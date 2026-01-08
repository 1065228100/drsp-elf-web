<template>
  <div class="bind-map-address-component">
    <el-form @submit.native.prevent ref="mapFormRef" label-width="80px" onsubmit="return false;" size="small">
      <el-form-item style="margin-bottom: 10px" label="限制地址：" v-if="fullAddressName">{{ fullAddressName }} </el-form-item>
      <div style="margin-bottom: 10px;padding: 0 8px">
        <div class="map-container-back">
          <div id="mapContainer" class="map-container"></div>
          <div class="input-container">
            <el-input type="text" id="mapInput" v-model="searchKey" class="map-input" autocomplete="off">
              <i slot="prefix" class="iconfont icondizhi1" />
            </el-input>
            <!--            <el-button icon="el-icon-search" type="primary" size="small" />-->
          </div>
        </div>
      </div>
      <el-form-item style="margin-bottom: 6px" label="已选地址：">
        <span>{{ markerInfo && markerInfo.fullAddress }}</span>
      </el-form-item>
      <el-form-item style="margin-bottom: 0px" label="经纬度：">
        <div v-if="markerInfo && markerInfo.location">
          <span>{{ markerInfo.location.lng }}, {{ markerInfo.location.lat }}</span>
        </div>
      </el-form-item>
      <!-- <el-form-item>
        <el-button type="primary" @click="tapSubmit">确定</el-button>
        <el-button @click="$emit('cancel')">取消</el-button>
      </el-form-item> -->
    </el-form>
  </div>
</template>

<script>
import { asyncMapContent } from '@/utils/map'

export default {
  name: 'bindMapAddress',
  props: {
    areaCode: { type: String },
    areaList: { type: Array, default: () => [] }
  },
  data() {
    return {
      searchKey: '',
      AMapContent: null,
      map: null,
      geocoder: null,
      infoWindow: null,
      placeSearch: null,
      autocomplete: null,
      markerInfo: null
    }
  },
  computed: {
    code() {
      return this.areaCode && this.areaCode.slice(0, 6)
    },
    fullAddressName() {
      return this.areaList.map((item) => item.areaName).join(' ')
    }
  },
  mounted() {
    this.initMap()
  },
  beforeDestroy() {
    // this.autocomplete.clear()
    const dom = document.querySelector('.amap-sug-result')
    dom.parentNode.removeChild(dom)
  },
  methods: {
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
        const map = new AMap.Map('mapContainer', {
          resizeEnable: true,
          keyboardEnable: false,
          city: this.code,
          citylimit: true,
          zoom: 15
        })
        this.map = map
        this.AMapContent = AMap
        map.setCity(this.code)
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
          size: 1,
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
            const poiArr = result.poiList.pois
            //添加marker
            if (poiArr.length && this.isSameCode(poiArr[0])) {
              const poi = poiArr[0]
              const fullAddress = `${poi.pname}${poi.cityname}${poi.adname}${poi.address}${poi.name}`
              this.setMarkerPoint(this.createContent(poi), fullAddress, poi.location)
            } else {
              this.$message.info('所选地址不在区域内')
            }
          }
        })
      })
    },
    setMarkerPoint(content, fullAddress, location) {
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
      s.push(`经纬度: ${lnglat.lng} , ${lnglat.lat}`)
      return s.join('<br>')
    },
    createContent(poi) {
      //信息窗体内容
      const s = []
      s.push('<b>名称：' + poi.name + '</b>')
      s.push('地址：' + poi.address)
      s.push('类型：' + poi.type)
      s.push(`经纬度: ${poi.location.lng} , ${poi.location.lat}`)
      return s.join('<br>')
    },
    tapSubmit() {
      if (this.markerInfo && this.markerInfo.location) {
        this.$emit('confirm', this.markerInfo)
      } else {
        this.$message.info('请地图选择具体地址')
      }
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
}</style>
