<!--
 * @Descripttion: 跟踪流程弹窗
 * @Author: hehua
 * @Date: 2024-06-29 12:59:11
 * @LastEditors: hehua
 * @LastEditTime: 2024-08-07 13:36:53
-->
<template>
  <el-dialog
    title="跟踪流程"
    :visible.sync="dialogVisible"
    custom-class="contentSettingDialog"
    :close-on-click-modal="false"
    append-to-body
    width="480px"
  >
    <div class="flow--container" :item="item" v-for="(item, index) in orderEventList" :key="index">
      <div class="flowTime">{{ formatTime(item.createTime) }}</div>
      <div class="circle">
        <img
          :class="isEnd(index) ? 'now' : 'before'"
          :src="require(`@/assets/imgs/flow/${isEnd(index) ? 'now' : 'before'}.png`)"
        />
        <div class="startLine" v-if="!index == 0"></div>
        <div class="endLine" v-if="!isEnd(index)"></div>
      </div>
      <div class="firstName" :class="getNameColor()">{{ getLabelFirst(item.type) }}</div>
      <div class="flowInfo">
        <div class="flowName">
          <span>{{ getLabel(item.type) }}</span>
          {{ item.signType }}
          <div v-if="item.signType.includes('异地')" class="signInlabel offLocation">{{ item.signType }}</div>
          <div v-if="item.signType.includes('现场')" class="signInlabel localLocation">{{ item.signType }}</div>
        </div>
        <div class="userName">{{ item.creatorUserInfo.name }}</div>
        <div class="remark" v-if="item.memo">{{ item.memo }}</div>
      </div>
    </div>
  </el-dialog>
</template>

<script>
import ApiOrder from '@/apis/order'
import flowTree from '@/components/flowTree/index'
import Utils from '@/utils'
import { OrderEvents } from '@/config/enums'
export default {
  name: 'flowInfo',
  props: ['orderDetail', 'orderNo', 'orderEvents'],
  components: {
    flowTree
  },
  data() {
    return {
      dialogVisible: false,
      orderEventList: [],
      newOrderEvents: {}
    }
  },
  created() {
    if (this.orderEvents) {
      this.newOrderEvents = {
        ...OrderEvents,
        ...this.orderEvents
      }
    } else {
      this.newOrderEvents = OrderEvents
    }
  },
  computed: {},
  methods: {
    initData() {
      this.dialogVisible = true
      ApiOrder.orderEvents({ orderNo: this.orderNo })
        .then((res) => {
          this.orderEventList = res.result
        })
        .catch((e) => {
          this.$log.error(e)
          this.pageLoading = false
          e.errMsg && this.$message.error(e.errMsg)
        })
    },
    isEnd(index) {
      return index == this.orderEventList.length - 1
    },
    formatTime(val) {
      return Utils.timeFormat(val, 'YYYY.MM.DD HH:mm')
    },
    getLabel(val) {
      return this.newOrderEvents[val] && this.newOrderEvents[val].label
    },
    getLabelFirst(val) {
      return (this.newOrderEvents[val] && this.newOrderEvents[val].label)[0]
    },
    getNameColor() {
      return 'nameLabel--normal'
    }
  }
}
</script>

<style scoped lang="scss">
.flow--container {
  padding-bottom: 24px;
  position: relative;

  .flowTime {
    font-family: PingFangSC-Regular, PingFang SC;
    font-weight: 400;
    font-size: 12px;
    color: #000000;
    line-height: 17px;
    text-align: center;
    font-style: normal;
    display: inline-block;
    vertical-align: top;
    position: relative;
    top: 5px;
  }

  .circle {
    display: inline-block;
    vertical-align: top;
    z-index: 100;

    .startLine {
      position: absolute;
      left: 121px;
      width: 3px;
      height: 12px;
      background: #eceef2;
      top: 0;
    }

    .endLine {
      position: absolute;
      left: 121px;
      width: 3px;
      height: calc(100% - 12px);
      background: #eceef2;
      top: 12px;
    }
  }

  img {
    z-index: 100;

    &.now {
      width: 16px;
      height: 16px;
      margin-left: 12px;
      margin-right: 12px;
      position: relative;
      top: 5px;
    }

    &.before {
      width: 8px;
      height: 8px;
      margin-left: 16px;
      margin-right: 16px;
      position: relative;
      top: 4px;
    }
  }

  .firstName {
    width: 24px;
    height: 24px;
    font-family: PingFangSC-Regular, PingFang SC;
    font-weight: 400;
    font-size: 14px;
    color: rgba(255, 255, 255, 0.9);
    line-height: 23px;
    text-align: center;
    font-style: normal;
    border-radius: 50%;
    display: inline-block;
    vertical-align: top;
  }

  .nameLabel--normal {
    background: linear-gradient(180deg, #80afff 0%, #317dff 100%);
  }

  .nameLabel--end {
    background: linear-gradient(180deg, #d2a5f4 0%, #a76ce4 100%);
  }

  .nameLabel--end-red {
    background: linear-gradient(180deg, #f4a5a5 0%, #e46c6c 100%);
  }

  .flowInfo {
    display: inline-block;
    vertical-align: top;
    margin-left: 6px;
    width: 240px;

    .flowName {
      font-family: PingFangSC-Medium;
      font-size: 14px;
      color: rgba(0, 0, 0, 0.9);
      font-style: normal;
      margin-top: 2px;
    }

    .userName,
    .remark {
      font-family: PingFangSC-Regular, PingFang SC;
      font-weight: 400;
      font-size: 12px;
      color: rgba(0, 0, 0, 0.65);
      font-style: normal;
      margin-top: 6px;
    }
  }
}

.signInlabel {
  width: 68px;
  height: 20px;
  border-radius: 4px;
  font-family: PingFangSC-Regular, PingFang SC;
  font-weight: 400;
  font-size: 12px;
  color: #ffffff;
  line-height: 20px;
  text-align: center;
  font-style: normal;
  display: inline-block;
  margin-left: 6px;

  &.offLocation {
    background: #ffa229;
  }

  &.localLocation {
    background: #00c777;
  }
}
</style>
