<template>
  <div class="order-follow-item-component">
    <div class="time-line line">{{ followInfo.createTime | timeFormat('YYYY.MM.DD HH:mm') }}</div>
    <div class="follow-line line" v-if="followInfo.followUserInfo">
      <span class="paddingr10">{{ followInfo.followUserInfo.name }}({{ followInfo.followUserInfo.phone }})</span>
      <span class="paddingr10">跟进</span>
      <span class="paddingr10">{{ followInfo.followedUserInfo.name }}({{ followInfo.followedUserInfo.phone }})</span>
      <span class="red">{{ followContent }}</span>
    </div>
    <!--    <div class="follow-content line"><span class="paddingr10">跟进内容:</span> {{ followInfo.content }}</div>-->
    <!--    <div class="follow-duration line">截止当前工单耗时{{ followInfo.duration | durationFormat('d') }}</div>-->
  </div>
</template>

<script>
export default {
  name: 'orderFollowItem',
  props: {
    followContent: String,
    followInfo: {
      type: Object,
      default: () => ({})
    }
  }
}
</script>

<style scoped lang="scss">
.order-follow-item-component {
  margin-right: 100px;
  padding: 20px 0;
  border-bottom: 1px solid #ccc;
  .line {
    padding: 5px 0;
  }
}
</style>
