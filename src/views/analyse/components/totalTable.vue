<template>
  <div class="totaltable" style="min-height: 500px" v-loading="loading">
    <el-table :data="eventList" style="width: 100%" :border="false">
      <el-table-column v-if="from == 'areaBusy'" :label="nameLabel" :width="nameLabelWidth" align="center" fixed="left">
        <template slot-scope="scope">
          <el-button
            v-if="scope.row.name !== '统计合计'"
            type="text"
            style="color: #317dff"
            @click="goAreaPersonBusy(scope.row)"
            >{{ scope.row.name }}</el-button
          >
          <span v-else>{{ scope.row.name }}</span>
        </template>
      </el-table-column>

      <el-table-column v-else prop="name" :label="nameLabel" :width="nameLabelWidth" align="center" fixed="left" />
      <el-table-column :label="title || ''" align="center">
        <el-table-column
          v-if="nameLabel == '服务站点'"
          prop="orderAvgNum"
          label="人均工单量"
          width="100px"
          align="center"
          fixed="left"
        />
        <el-table-column prop="orderNum" label="工单总量" align="center" />
        <el-table-column prop="wxorderNum" label="维修单总量" width="100px" align="center" />
        <el-table-column label="维修单详情" align="center">
          <el-table-column prop="wxfinishOrderNum" label="已完成" align="center"> </el-table-column>
          <el-table-column prop="wxnotFinishOrderNum" label="未完成" align="center"> </el-table-column>
          <el-table-column prop="wxcloseOrderNum" label="已关闭" align="center"> </el-table-column>
        </el-table-column>
        <el-table-column prop="gcorderNum" label="工程单总量" width="100px" align="center" />
        <el-table-column label="工程单详情" align="center">
          <el-table-column prop="gcfinishOrderNum" label="已完成" align="center"> </el-table-column>
          <el-table-column prop="gcnotFinishOrderNum" label="未完成" align="center"> </el-table-column>
          <el-table-column prop="gccloseOrderNum" label="已关闭" align="center"> </el-table-column>
        </el-table-column>
        <el-table-column prop="xjorderNum" label="巡检单总量" width="100px" align="center" />
        <el-table-column label="巡检单详情" align="center">
          <el-table-column prop="xjfinishOrderNum" label="已完成" align="center"> </el-table-column>
          <el-table-column prop="xjnotFinishOrderNum" label="未完成" align="center"> </el-table-column>
          <el-table-column prop="xjcloseOrderNum" label="已关闭" align="center"> </el-table-column>
        </el-table-column>
        <el-table-column prop="sxorderNum" label="事项单总量" width="100px" align="center" />
        <el-table-column label="事项单详情" align="center">
          <el-table-column prop="sxfinishOrderNum" label="已完成" align="center"> </el-table-column>
          <el-table-column prop="sxnotFinishOrderNum" label="未完成" align="center"> </el-table-column>
          <el-table-column prop="sxcloseOrderNum" label="已关闭" align="center"> </el-table-column>
        </el-table-column>
      </el-table-column>
      <!-- 值守单 -->
      <el-table-column prop="zsorderNum" label="值守单总量" width="100px" align="center" />
      <el-table-column label="值守单详情" align="center">
        <el-table-column prop="zsfinishOrderNum" label="已完成" align="center"> </el-table-column>
        <el-table-column prop="zsnotFinishOrderNum" label="未完成" align="center"> </el-table-column>
        <el-table-column prop="zscloseOrderNum" label="已关闭" align="center"> </el-table-column>
      </el-table-column>

      <el-table-column label="日工单量" align="center" fixed="right">
        <template slot-scope="scope">
          <el-button type="text" style="color: #317dff" @click="viewDetail(scope.row)">查看</el-button>
        </template>
      </el-table-column>
      <el-table-column
        v-if="['allPersonBusy', 'areaPersonBusy'].includes(from)"
        prop="attendanceDays"
        label="出勤天数"
        align="center"
        fixed="right"
      >
      </el-table-column>
    </el-table>
    <!-- 日历弹窗 -->
    <el-dialog :title="dialogTitle" :visible.sync="dialogVisible" width="700px">
      <div class="datePicker fbc">
        <div class="dateBox">
          <p style="padding-bottom: 10px; font-size: 15px">当前工单统计时间：{{ beginTime }} ~ {{ endTime }}</p>
          <div class="fc">
            <div class="dateBox-item">
              <div class="fc">
                <img src="@/assets/imgs/analyse/dateBox_icon_1.png" alt="" srcset="" />
                <p class="item-title">合计工单量（个）</p>
              </div>
              <p class="item-num">{{ curRow.orderNum }}</p>
            </div>
            <div class="dateBox-item" v-if="['allPersonBusy', 'areaPersonBusy'].includes(from)">
              <div class="fc">
                <img src="@/assets/imgs/analyse/dateBox_icon_2.png" alt="" srcset="" />
                <p class="item-title">合计出勤天数（个）</p>
              </div>
              <p class="item-num">{{ curRow.attendanceDays }}</p>
            </div>
          </div>
        </div>

        <el-date-picker
          style="width: 200px"
          v-model="picker"
          type="month"
          placeholder="请选择查看月份"
          :clearable="false"
          @change="changeMonth"
        ></el-date-picker>
      </div>
      <el-calendar v-model="value">
        <template slot="dateCell" slot-scope="{ date, data }">
          <div class="dateCell">
            <p class="dateCell-date">
              {{ `${data.day.split('-').slice(1)[0]}-${data.day.split('-').slice(1)[1]}` }}
            </p>
            <div class="numBox fcc" style="width: 100%; height: 100%" v-if="getNumber(data.day)">
              <p class="dateCell-number">{{ getNumber(data.day) }}</p>
            </div>
          </div>
        </template>
      </el-calendar>
    </el-dialog>
  </div>
</template>

<script>
import Utils from '@/utils'
import ApiAnalyes from '@/apis/analyes'
export default {
  name: 'totaltable',
  components: {},
  props: {
    data: {
      type: Array,
      default: () => []
    },
    title: String,
    queryTimeTypeLabel: String,
    from: String
  },
  data() {
    return {
      dialogVisible: false,
      picker: new Date(),
      value: new Date(),
      eventList: [],
      keyList: [
        { label: '维修单 ', key: 1, labelKey: 'wx' },
        { label: '工程单', key: 2, labelKey: 'gc' },
        { label: '巡检单', key: 3, labelKey: 'xj' },
        { label: '事项单', key: 4, labelKey: 'sx' },
        { label: '值守单', key: 5, labelKey: 'zs' }
      ],
      loading: false,
      nameLabel: '人员名称',
      nameLabelWidth: '120px',
      trendStatList: [], //日工单量日历查看
      curRow: {},
      beginTime: '',
      endTime: '',
      queryTimeType: 6
    }
  },
  created() {},
  computed: {
    dialogTitle() {
      return `“${this.curRow.name}”日${this.queryTimeTypeLabel}情况`
    }
  },
  methods: {
    async getBusynessProviderUser(val, type) {
      if (type == 'areaPersonBusy') {
        this.nameLabel = '服务站人员名称'
      } else {
        this.nameLabel = '人员名称'
      }
      this.loading = true
      const eventList = []
      const res = await ApiAnalyes.getBusynessProviderUser(val)
      this.beginTime = val.beginTime
      this.endTime = val.endTime
      this.queryTimeType = val.queryTimeType
      this.value = new Date(val.beginTime)
      this.picker = new Date(val.beginTime)
      res.result.forEach((item) => {
        item.orderAvgNum = item.orderAvgNum.toFixed(2)
        item.typeStat.forEach((statItem) => {
          item = { ...item, ...this.replceLabel(statItem) }
        })
        eventList.push(item)
      })
      this.eventList = eventList
      this.loading = false
    },
    async getBusynessCustomer(val) {
      this.nameLabelWidth = '150px'
      this.nameLabel = '网点名称'
      this.loading = true
      const eventList = []
      const res = await ApiAnalyes.getBusynessCustomer({ ...val, source: null })
      this.beginTime = val.beginTime
      this.endTime = val.endTime
      this.value = new Date(val.beginTime)
      this.picker = new Date(val.beginTime)
      res.result.forEach((item) => {
        item.orderAvgNum = item.orderAvgNum.toFixed(2)
        item.typeStat.forEach((statItem) => {
          item = { ...item, ...this.replceLabel(statItem) }
        })
        eventList.push(item)
      })
      this.eventList = eventList
      this.loading = false
    },
    async getBusynessProvider(val) {
      this.nameLabel = '服务站点'
      this.loading = true
      const eventList = []
      const res = await ApiAnalyes.getBusynessProvider(val)
      this.beginTime = val.beginTime
      this.endTime = val.endTime
      this.value = new Date(val.beginTime)
      this.picker = new Date(val.beginTime)
      res.result.forEach((item) => {
        item.orderAvgNum = item.orderAvgNum.toFixed(2)
        item.typeStat.forEach((statItem) => {
          item = { ...item, ...this.replceLabel(statItem) }
        })
        eventList.push(item)
      })
      this.eventList = eventList
      this.loading = false
    },
    ///替换列表中各个单子的key值
    replceLabel(item) {
      const _k = this.keyList.find((i) => i.key == item.orderType)
      if (!_k) return item
      const reItem = {}
      for (const i in item) {
        reItem[`${_k.labelKey}${i}`] = item[i]
      }
      return reItem
    },
    viewDetail(row) {
      this.trendStatList = row.trendStat || []
      this.curRow = row
      this.dialogVisible = true
    },
    getNumber(val) {
      const _a = this.trendStatList.find((item) => item.name == val)
      return _a ? _a.orderNum || '' : ''
    },
    isCurrentMonth(val) {
      const _month = Utils.stampFormat(this.picker, 'YYYY-MM-DD')
      const _curMonth = _month.split('-')[1]
      const _valMonth = val.split('-')[1]
      return _curMonth === _valMonth
    },
    changeMonth() {
      this.value = new Date(this.picker)
    },
    goAreaPersonBusy(row) {
      const _a = [this.beginTime, this.endTime, this.queryTimeType]
      sessionStorage.setItem('areaPersonBusyTimeObj', JSON.stringify(_a))
      this.$router.push({
        path: '/analyse/areaPersonBusy',
        query: {
          providerId: row.id,
          providerName: row.name,
          backPath: '/analyse/areaBusy'
        }
      })
    }
  }
}
</script>
<style lang="scss" scoped>
/deep/ .el-calendar .el-calendar__body .el-calendar-table td.next,
/deep/ .el-calendar .el-calendar__body .el-calendar-table td.prev {
  pointer-events: none;
  color: #c0c4cc;

  .dateCell-date {
    color: #c0c4cc !important;
  }
}

/deep/ .el-calendar .el-calendar__body .el-calendar-table td.next .dateCell-date,
/deep/ .el-calendar .el-calendar__body .el-calendar-table td.prev .dateCell-date {
  // display: none;
}

/deep/ .el-calendar__header,
/deep/ .el-calendar__button-group {
  display: none;
}

/deep/ .el-dialog__body {
  padding: 0 20px;
}

/deep/ .el-dialog {
  border-radius: 8px;

  .el-dialog__header {
    border-bottom: 1px solid #dfe1e5;
  }

  .datePicker {
    padding-top: 16px;
    width: 100%;

    .dateBox {
      .dateBox-item {
        margin-right: 10px;
        padding: 12px;
        background: #ffffff;
        box-shadow: 0px 0px 3px 0px rgba(0, 0, 0, 0.09);
        border-radius: 3px;

        img {
          width: 12px;
          height: 12px;
          margin-right: 5px;
        }

        .item-num {
          padding-top: 3px;
          font-size: 16px;
          font-family: PingFangSC-Medium;
          color: #252b3a;
          line-height: 21px;
        }

        .item-title {
          font-size: 12px;
          font-weight: 400;
          color: #868c98;
        }
      }
    }
  }

  .dateCell {
    width: 100%;
    height: 100%;
    display: flex;
    flex-direction: column;

    .dateCell-date {
      color: #c0c4cc;
      text-align: right;
      font-size: 12px;
      color: rgba(0, 0, 0, 0.9);
    }

    .dateCell-number {
      font-weight: bold;
      background: #ffb962;
      border-radius: 8px;
      padding: 2px 9px;
      font-size: 12px;
      font-family: PingFangSC-Medium;
      color: rgba(#fff, 0.9);
    }
  }
}

.fbc {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.fc {
  display: flex;
  align-items: center;
}

.fcc {
  display: flex;
  align-items: center;
  justify-content: center;
}
</style>
