<template>
  <div class="flow--container">
    <div class="flowTime">{{ formatTime(item.createTime) }}</div>
    <div class="circle">
      <img :class="isEnd ? 'now' : 'before'" :src="require(`@/assets/imgs/flow/${isEnd ? 'now' : 'before'}.png`)" />
      <div class="startLine" v-if="!isStart"></div>
      <div class="endLine" v-if="!isEnd"></div>
    </div>
    <div class="firstName" :class="getNameColor()">{{ getLabelFirst(item.type) }}</div>
    <div class="flowInfo">
      <div class="flowName">
        <span>{{ getLabel(item.type) }}</span>
        <div v-if="item.signType.includes('异地')" class="signInlabel offLocation">{{ item.signType }}</div>
        <div v-if="item.signType.includes('现场')" class="signInlabel localLocation">{{ item.signType }}</div>
      </div>
      <div class="userName">{{ item.creatorUserInfo.name }}</div>
      <div class="remark" v-if="item.memo">{{ item.memo }}</div>
    </div>
  </div>
</template>

<script>
import Utils from '@/utils'
import { OrderEvents } from '@/config/enums'
export default {
  name: 'orgStations',
  data() {
    return {}
  },
  props: ['item', 'isEnd', 'isStart'],
  computed: {},
  mounted() {},
  methods: {
    formatTime(val) {
      return Utils.timeFormat(val, 'YYYY.MM.DD HH:mm')
    },
    getLabel(val) {
      return OrderEvents[val] && OrderEvents[val].label
    },
    getLabelFirst(val) {
      return (OrderEvents[val] && OrderEvents[val].label)[0]
    },
    getNameColor() {
      return 'nameLabel--normal'
      // let redList = [
      //   'RETURN',
      //   'REVOKE',
      //   'CANCELED',
      //   'DISCARD',
      //   'REJECTED',
      //   'REJECT',
      //   'CLOSED',
      //   'CLOSE',
      //   'COMPANION_CANCEL',
      //   'CANCEL'
      // ]
      // if (redList.includes(this.item.type)) {
      //   return 'nameLabel--end-red'
      // } else {
      //   if (!this.isEnd) {
      //     return 'nameLabel--normal'
      //   } else {
      //     return 'nameLabel--end'
      //   }
      // }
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
