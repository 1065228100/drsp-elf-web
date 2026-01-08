<template>
  <div class="order-total">
    <el-row :gutter="20" class="order-sta-row">
      <el-col :span="8" class="row-frist">
        <div class="orderBox">
          <div class="fbc" style="border-bottom: 1px solid #eeeeee">
            <p class="area-title">服务站人员工单总量</p>
            <a class="lookmore" @click="pagePush">查看更多</a>
          </div>
          <FormItemLeft from="totalOrder" @change="formChangeLeft" :pIds="pIds"></FormItemLeft>
          <charts class="chartsStyle" :option="workOrderPieOptions"></charts>
        </div>
      </el-col>
      <el-col :span="16" class="row-last">
        <div class="orderBox">
          <div class="fbc" style="border-bottom: 1px solid #eeeeee">
            <p class="area-title">服务站人员日工单趋势分析</p>
          </div>
          <div class="fec">
            <formItem from="totalOrder" @change="formChange" :pIds="pIds"></formItem>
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
import formItem from '@/views/analyse/components/formItem.vue'
import FormItemLeft from '@/views/analyse/components/formItemLeft.vue'

export default {
  name: '',
  components: { charts, formItem, FormItemLeft },
  props: {
    histogramList: {
      type: Array,
      default: () => []
    },
    workDailyOrderList: {
      type: Object,
      default: {
        date: [],
        trend: []
      }
    },
    pIds: {
      type: String,
      default: ''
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
      currentArea: '',
      areasList: [{ areaName: '萧山服务站点', areaId: '123' }],
      params: {}
    }
  },
  watch: {
    histogramList: {
      handler(val) {
        this.workOrderPieOptions.series[0].data = val
      },
      deep: true
    },
    workDailyOrderList: {
      handler(val) {
        const strList = val.trend.map((item) => item.name)
        this.workDailyOrderOptions.legend.data = strList
        this.workDailyOrderOptions.series = val.trend
        this.workDailyOrderOptions.xAxis.data = val.date
      },
      deep: true
    }
  },
  methods: {
    formChange(val) {
      this.params = val
      this.$emit('change', val)
    },
    formChangeLeft(val) {
      this.params = val
      this.$emit('changeLeft', val)
    },
    pagePush() {
      const _a = [this.timeObj.beginTime, this.timeObj.endTime, this.timeObj.queryTimeType]
      sessionStorage.setItem('areaPersonBusyTimeObj', JSON.stringify(_a))
      this.$router.push({
        path: '/analyse/areaPersonBusy',
        query: {
          providerId: this.params.providerIds[0],
          providerName: this.params.pageOrgName,
          backPath: '/analyse/workorder'
        }
      })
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
  min-height: 660px;
  width: 100%;
  // padding: 0 8px;
  // background-color: #F6F8F9;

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

  .tendency {
    display: inline-block;
    text-align: center;
    line-height: 30px;
    margin-right: 12px;
    width: 128px;
    height: 30px;
    border-radius: 32px;
    background: #ffffff;
    color: #4e5969;
    border: 1px solid #f2f3f8;
    cursor: pointer;
  }

  .tendency:hover {
    background: #f2f3f8;
  }

  .trend-active {
    color: #1664ff;
    background: #f2f3f8;
  }
}

.tendency-box {
  padding-bottom: 30px;
}

.chartsStyle {
  width: 100%;
  height: 520px;
  display: inline-block;
}

.orderBox {
  background-color: #fff;
  padding: 0 20px;
  border-radius: 4px;
  box-sizing: border-box;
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
