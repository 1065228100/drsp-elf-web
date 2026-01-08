<template>
  <div class="outsource-item-component">
    <div class="name-credit-line">
      <div class="name-box item">
        <div class="avatar">
          <img
            class="full-image"
            :src="(outsourceInfo.outsourcer && outsourceInfo.outsourcer.avatar) || DefaultAvatar"
          />
        </div>
        <span class="name">{{ outsourceInfo.outsourcer && outsourceInfo.outsourcer.name }}</span>
      </div>
    </div>
    <div class="detail-line">
      <div class="detail-info">
        <div class="item">
          <span>联系人:</span>
          <span class="blue">{{ outsourceInfo.contactName }}({{ outsourceInfo.telephone }})</span>
        </div>
        <div class="item">
          <span class="title">预估报价:</span>
          <span class="blue">￥{{ outsourceInfo.price | li2yuan }}</span>
        </div>
      </div>
      <div class="detail-operation">
        <el-button
          size="small"
          type="primary"
          :disabled="getBidStatus(outsourceInfo.status).disable"
          v-if="isDispatch"
          v-hasPermission="getBidStatus(outsourceInfo.status).permit"
          @click="$emit('dispatch')"
          >{{ getBidStatus(outsourceInfo.status).btnLabel }}</el-button
        >
        <el-button
          size="small"
          type="primary"
          v-hasPermission="getBidStatus(outsourceInfo.status).permit"
          :disabled="getBidStatus(outsourceInfo.status).disable"
          v-if="isReDispatch"
          @click="$emit('reDispatch')"
        >
          {{ getBidStatus(outsourceInfo.status).btnLabel }}
        </el-button>
      </div>
    </div>
  </div>
</template>

<script>
import DefaultAvatar from './../../../assets/imgs/avatar.png'
import { ProjectOrderStatus } from '../../../config/enums'

const BidStatus = {
  biding: { label: '竞标中', btnLabel: '派单', val: 0, permit: 'dispatch' },
  bidSuccess: { label: '竞标成功', btnLabel: '已派单', disable: true, val: 1 },
  bidFail: { label: '被拒绝', btnLabel: '改派', val: 2, permit: 'changeDispatch' },
  bidCancel: { label: '取消接单', btnLabel: '外包商取消', val: 3, disable: true },
  dispatchChanged: { label: '已改派', btnLabel: '再次派单', val: 4, permit: 'againDispatch' }
}

export default {
  name: 'outsourceItem',
  data() {
    return {
      DefaultAvatar
    }
  },
  props: {
    permissionOperation: Boolean,
    statusConfig: Object,
    outsourceInfo: {
      type: Object,
      default: () => ({})
    }
  },
  computed: {
    isDispatch() {
      return this.permissionOperation && this.statusConfig.key === ProjectOrderStatus.READY_DISPATCH.key
    },
    isReDispatch() {
      return this.permissionOperation && this.statusConfig.key === ProjectOrderStatus.READY_ACCEPT.key
    }
  },
  methods: {
    getBidStatus(status) {
      let item = Object.values(BidStatus).find((item) => item.val === status)
      return item || {}
    }
  }
}
</script>

<style scoped lang="scss">
.outsource-item-component {
  padding: 20px 30px;
  border-bottom: 1px solid #ccc;
  color: #9e9e9e;
  .name-credit-line {
    display: flex;
    justify-content: flex-start;
    height: 60px;
    padding: 10px 0;
    line-height: 40px;
    .name-box {
      display: flex;
      padding-right: 40px;
      .avatar {
        margin-right: 10px;
        font-size: 0;
        width: 40px;
        height: 40px;
        border-radius: 20px;
        overflow: hidden;
      }
    }
  }
  .detail-line {
    display: flex;
    justify-content: space-between;
    padding: 0 50px;
    .detail-info {
      display: flex;
      justify-content: flex-start;
      .item {
        width: 300px;
      }
    }
  }
}
</style>
