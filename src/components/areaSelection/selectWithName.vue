<template>
  <div class="area-selection-component">
    <el-col :span="spanWidth">
      <el-select
        v-model="currentProvince"
        placeholder="选择省"
        @change="changeProvince"
        :disabled="disabled"
        :loading="pLoading"
        clearable
        ref="province"
      >
        <template v-for="item in provinces">
          <el-option :label="item.areaName" :value="item.id" :key="item.id"/>
        </template>
      </el-select>
    </el-col>
    <el-col :span="spanWidth" v-if="level !== 'province'">
      <el-select
        v-model="currentCity"
        placeholder="选择市(州)"
        @change="changeCity"
        :disabled="disabled"
        clearable
        :loading="cityLoading"
      >
        <template v-for="item in cities">
          <el-option :label="item.areaName" :value="item.id" :key="item.id"/>
        </template>
      </el-select>
    </el-col>
    <el-col :span="spanWidth" v-if="level === 'area'">
      <el-select
        v-model="currentArea"
        placeholder="选择县(区)"
        @change="changeArea"
        :disabled="disabled"
        clearable
        :loading="aLoading"
      >
        <template v-for="item in areas">
          <el-option :label="item.areaName" :value="item.id" :key="item.id"/>
        </template>
      </el-select>
    </el-col>
  </div>
</template>

<script>
import ApiFoundation from './../../apis/foundation'

const types = { province: 'province', city: 'city', area: 'area' }
export default {
  name: 'AreaSelection',
  data() {
    return {
      provinces: [],
      cities: [],
      areas: [],
      pLoading: false,
      cityLoading: false,
      aLoading: false
    }
  },
  props: {
    disabled: Boolean,
    level: {
      default: 'area', //可选   province  city area
      type: String
    },
    provinceId: {
      type: String | Number,
      default: ''
    },
    cityId: {
      type: String | Number,
      default: ''
    },
    areaId: {
      type: String | Number,
      default: ''
    },
    value: {
      type: String | Array,
      default: () => []
    }
  },
  watch: {
    currentProvince(val) {
      const targetItem = this.provinces.find((item) => {
        return item.id === val
      })
      this.setValue(types.province)
      if (val && !targetItem) {
        this.queryArea(types.province)
      }
    },
    currentCity(val) {
      const targetItem = this.cities.find((item) => {
        return item.id === val
      })
      this.setValue(types.city)
      if (val && !targetItem) {
        this.queryArea(types.city)
      }
    },
    currentArea(val) {
      const targetItem = this.areas.find((item) => {
        return item.id === val
      })
      this.setValue(types.area)
      if (val && !targetItem) {
        this.queryArea(types.area)
      }
    }
  },
  mounted() {
    !this.provinces.length && this.queryArea()
    this.$nextTick(() => {
      if (this.currentProvince) {
        this.queryArea(types.city)
      }
      if (this.currentCity) {
        this.queryArea(types.area)
      }
    })
  },
  computed: {
    currentProvince: {
      get() {
        return this.provinceId
      },
      set(val) {
        this.$emit('update:provinceId', val)
      }
    },
    currentCity: {
      get() {
        return this.cityId
      },
      set(val) {
        this.$emit('update:cityId', val)
      }
    },
    currentArea: {
      get() {
        return this.areaId
      },
      set(val) {
        this.$emit('update:areaId', val)
      }
    },
    spanWidth() {
      if (this.level === 'province') {
        return 24
      } else if (this.level === 'city') {
        return 12
      }
      return 8
    }
  },
  methods: {
    provinceName() {
      let provice = this.provinces.find((x) => {
        return x.id == this.provinceId
      })
      if (provice) {
        return provice.areaName
      }
      return null
    },
    cityName() {
      let city = this.cities.find((x) => {
        return x.id == this.cityId
      })
      if (city) {
        return city.areaName
      }
      return null
    },
    areaName() {
      let area = this.areas.find((x) => {
        return x.id == this.areaId
      })
      if (area) {
        return area.areaName
      }
      return null
    },
    changeProvince() {
      if (this.level !== 'province') {
        this.cities = []
        this.areas = []
        this.currentCity = ''
        this.currentArea = ''
        const targetValue = [...this.value]
        targetValue[1] = undefined
        targetValue[2] = undefined
        this.$emit('input', targetValue)
        this.$nextTick(() => {
          this.provinceId && this.queryArea(types.city)
        })
      }
    },
    getSelectLabel(mySelect) {
      const selectDOM = this.$refs[mySelect].$el
      const selectedLabel = selectDOM.innerText || selectDOM.textContent
      return selectedLabel
    },
    changeCity() {
      if (this.level === 'area') {
        this.areas = []
        this.currentArea = ''
        const targetValue = [...this.value]
        targetValue[2] = undefined
        this.$emit('input', targetValue)
        this.$nextTick(() => {
          this.cityId && this.queryArea(types.area)
        })
      }
    },
    changeArea() {},
    setValue(type = types.province) {
      if (type === types.province && this.provinces.length && this.currentProvince) {
        const targetItem = this.provinces.find((item) => {
          return item.id === this.currentProvince
        })
        if (targetItem) {
          const targetValue = [...this.value]
          targetValue[0] = { areaId: this.currentProvince, areaName: targetItem.areaName }
          this.$emit('input', targetValue)
        }
      } else if (type === types.city && this.cities.length && this.currentCity) {
        const targetItem = this.cities.find((item) => {
          return item.id === this.currentCity
        })
        if (targetItem) {
          const targetValue = [...this.value]
          targetValue[1] = { areaId: this.currentCity, areaName: targetItem.areaName }
          this.$emit('input', targetValue)
        }
      } else {
        if (type === types.area && this.areas.length && this.currentArea) {
          const targetItem = this.areas.find((item) => {
            return item.id === this.currentArea
          })
          if (targetItem) {
            const targetValue = [...this.value]
            targetValue[2] = { areaId: this.currentArea, areaName: targetItem.areaName }
            this.$emit('input', targetValue)
          }
        }
      }
    },
    //type = province  city  area
    queryArea(type = types.province) {
      let parentId
      if (type === types.province) {
        parentId = 0
        this.pLoading = true
      } else if (type === types.city) {
        parentId = this.currentProvince
        this.cityLoading = true
      } else {
        parentId = this.currentCity
        this.aLoading = true
      }
      ApiFoundation.areaQuery({ parentId })
        .then((res) => {
          if (type === types.province) {
            this.provinces = res.result
            this.setValue(types.province)
          } else if (type === types.city) {
            this.cities = res.result
            this.setValue(types.city)
          } else {
            this.areas = res.result
            this.setValue(types.area)
          }
        })
        .catch((err) => {
          this.$log.error(err)
        })
        .finally(() => {
          this.cityLoading = false
          this.pLoading = false
          this.aLoading = false
        })
    }
  }
}
</script>

<style scoped lang="scss">
.area-selection-component {
  max-width: 700px;
}
</style>
