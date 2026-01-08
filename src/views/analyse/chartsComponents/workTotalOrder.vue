<template>
  <div class="order-total">
    <el-row :gutter="20" class="order-sta-row">
      <el-col :span="8" class="row-frist">
        <div class="orderBox">
          <div class="fbc" style="border-bottom: 1px solid #eeeeee;">
            <p class="area-title" v-if="from === 'default'">服务站工单总量</p>
            <p class="area-title" v-else>网点工单总量</p>
            <a class="lookmore" @click="goToPage()">查看更多</a>
          </div>
          <div class="fec">
            <FormItemLeft
              :from="from"
              :pIds="pIds"
              @change="formChangeLeft"
              @providertypeChange="providertypeChange"
            ></FormItemLeft>
          </div>
          <charts class="chartsStyle" style="margin-top: -30px;" :option="regWorkOrderOptions"></charts>
        </div>
      </el-col>
      <el-col :span="16" class="row-last">
        <div class="orderBox">
          <div class="fbc" style="border-bottom: 1px solid #eeeeee;">
            <p class="area-title" v-if="from === 'default'">服务站日工单趋势分析</p>
            <p class="area-title" v-else>网点日工单趋势分析</p>
          </div>
          <div class="fbc">
            <div v-if="from === 'default'">
              <span
                class="tendency-item"
                v-for="(item, index) in tendencyList"
                :class="{ 'trend-active': params.pageTendency == item.value }"
                @click="changeTendency(item.value)"
              >
                {{
                item.label
                }}
              </span>
            </div>
            <formItem
              style="padding: 20px 10px;"
              :from="from"
              :pIds="pIds"
              @change="formChange"
              @providertypeChange="providertypeChange"
            ></formItem>
          </div>
          <charts class="chartsStyle" :option="workDailyOrderOptions"></charts>
        </div>
      </el-col>
    </el-row>
  </div>
</template>

<script>
import charts from '@/views/analyse/components/charts.vue'
import options from '../options'
import ProviderSelect from '@/components/providerSelect/index'
import formItem from '@/views/analyse/components/formItem.vue'
import FormItemLeft from '@/views/analyse/components/formItemLeft.vue'

export default {
  name: '',
  components: { charts, ProviderSelect, formItem, FormItemLeft },
  props: {
    from: {
      type: String,
      default: 'default' //default Outlets
    },
    topBarDatList: {
      type: Array,
      default: () => []
    },
    pIds: {
      type: String,
      default: ''
    },
    dailyTrendList: {
      type: Object,
      default: {
        date: [],
        trend: []
      }
    },
    timeObj: {
      type: Object,
      default: () => {}
    }
  },
  data() {
    return {
      workDailyOrderOptions: JSON.parse(JSON.stringify(options.workDailyOrder)),
      workOrderPieOptions: options.workOrderPieOptions,
      currentFix: '',
      fixList: [{ label: '全部', value: '' }, { label: '维修单', value: 'fixed' }],
      tendencyList: [{ label: '服务站日工单趋势', value: 'area' }, { label: '人均日工单趋势', value: 'person' }],
      params: {
        providerIds: []
      }
    }
  },
  watch: {
    dailyTrendList: {
      handler(val) {
        const strList = val.trend.map((item) => item.name)
        this.workDailyOrderOptions.legend.data = strList
        this.workDailyOrderOptions.series = val.trend
        this.workDailyOrderOptions.xAxis.data = val.date
        this.$forceUpdate()
      },
      deep: true
    },
    pIds(val) {
      this.params.providerIds = val ? [val] : []
      if (val == '') this.params.pageTendency = 'area'
    }
  },
  computed: {
    regWorkOrderOptions() {
      return options.regWorkOrderOptions(this.topBarDatList)
    },
    title() {
      if (this.from == 'default') return '服务站工单总量排行及日工单趋势分析'
      if (this.from == 'Outlets') return '网点工单总量排行及日工单趋势分析'
    }
  },
  created() {
    this.params.pageTendency = 'area'
  },
  methods: {
    goToPage() {
      const _a = [this.timeObj.beginTime, this.timeObj.endTime, this.timeObj.queryTimeType]
      if (this.from === 'default') {
        sessionStorage.setItem('areaBusyTimeObj', JSON.stringify(_a))
        this.$router.push('/analyse/areaBusy')
      } else {
        sessionStorage.setItem('qutletsOrderTimeObj', JSON.stringify(_a))
        this.$router.push('/analyse/QutletsOrder?source=' + this.params.source)
      }
    },
    formChangeLeft(val) {
      this.params = { ...this.params, ...val }
      this.$emit('changeLeft', this.params)
    },
    formChange(val) {
      this.params = { ...this.params, ...val }
      this.$emit('change', this.params)
    },
    changeTendency(val) {
      this.params.pageTendency = val
      this.$emit('change', this.params)
    },
    providertypeChange(val) {
      this.params = { ...this.params, ...val }
      this.$emit('providertypeChange', this.params)
    }
  }
}
</script>
<style lang="scss" scoped>
.lookmore {
  font-size: 12px;
  color: #165dff;
  line-height: 17px;
  cursor: pointer;
}

// 工单总量&趋势分析、人员工总量&日趋势分析
.order-total {
  height: 700px;
  width: 100%;
  margin: 0 0 0;
  overflow: hidden;
  .total-title {
    width: 100%;
    box-sizing: border-box;
    display: flex;
    justify-content: space-between;
    font-size: 16px;
    font-family: PingFangSC-Medium;
    color: #1d2129;
    line-height: 16px;
    padding: 20px;
  }

  .total-divider {
    margin: 0 !important;
  }

  .area-title {
    height: 32px;
    margin-top: 16px;
    margin-bottom: 10px;
    line-height: 32px;
  }

  .area-line-right {
    display: flex;
    justify-content: space-between;
  }

  .fbc {
    display: flex;
    justify-content: space-between;
    align-items: center;
  }

  .tendency-item {
    display: inline-block;
    text-align: center;
    line-height: 25px;
    margin-right: 12px;
    width: 118px;
    height: 25px;
    font-size: 13px;
    border-radius: 32px;
    background: #ffffff;
    color: #4e5969;
    border: 1px solid #f2f3f8;
    cursor: pointer;
  }

  .tendency-item:hover {
    background: #f2f3f8;
  }

  .trend-active {
    color: #1664ff;
    background: #f2f3f8;
  }
}

.chartsStyle {
  width: 100%;
  height: 600px;
  overflow-y: auto;
  display: inline-block;
}

.orderBox {
  background-color: #fff;
  padding: 0 20px;
  border-radius: 4px;
  box-sizing: border-box;
  height: 700px;
}

.fbc {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.fec {
  display: flex;
  justify-content: flex-end;
  align-items: center;
}

.order-sta-row {
  width: 100%;
  display: flex;
  margin-left: 0 !important;
  margin-right: 0 !important;
  .row-frist {
    padding-left: 0px !important;
  }
  .row-last {
    padding-right: 0px !important;
  }
}
</style>
