<template>
  <el-row class="repairContainer">
    <el-col :span="24" class="info--container">
      <div class="repair-module-process-component detail-module">
        <div class="repairContainer-titleBox fbc">
          <p class="repairContainer-title">验收信息</p>
        </div>
        <div v-if="orderDetail.commentInfo" class="module-content">
          <ItemLine label="响应速度" customize>
            <div class="rate--container">
              <rating :rating="orderDetail.commentInfo.speed" />
              <span>{{ orderDetail.commentInfo.speed | rateText }}</span>
            </div>
          </ItemLine>
          <ItemLine label="服务态度" customize>
            <div class="rate--container">
              <rating :rating="orderDetail.commentInfo.attitude" />
              <span>{{ orderDetail.commentInfo.attitude | rateText }}</span>
            </div>
          </ItemLine>
          <ItemLine label="服务质量" customize>
            <div class="rate--container">
              <rating :rating="orderDetail.commentInfo.quality" />
              <span>{{ orderDetail.commentInfo.quality | rateText }}</span>
            </div>
          </ItemLine>
          <ItemLine label="验收说明" :cont="orderDetail.commentInfo.sign || '-'"></ItemLine>
          <ImageItemLine label="验收图片" :urls="orderDetail.commentInfo.commentFileUrls"></ImageItemLine>
          <ItemLine label="验收人" :cont="orderDetail.commentInfo.commentUserName || '-'"></ItemLine>
          <ItemLine label="验收时间" :cont="orderDetail.commentInfo.createTime | timeFormat('YYYY-MM-DD HH:mm')">
          </ItemLine>
          <!-- 2.8.2签名 -->
          <ItemLine label="签名" customize v-if="orderDetail.commentInfo.signUrl">
            <img :src="orderDetail.commentInfo.signUrl" alt="" />
          </ItemLine>
          <!-- 2.8.2签名 -->
        </div>
      </div>
    </el-col>
  </el-row>
</template>

<script>
import ItemLine from '@/views/order/publicComponents/itemLine/index.vue'
import ImageItemLine from '@/views/order/publicComponents/itemLine/imageItemLine.vue'
import rating from '@/components/rating/index'
export default {
  name: 'operationRepairModuleDetail',
  props: ['orderDetail'],
  components: {
    ItemLine,
    ImageItemLine,
    rating
  },
  filters: {
    rateText(val) {
      if (val === 1) {
        return `很差`
      } else if (val === 2) {
        return `差`
      } else if (val === 3) {
        return `一般`
      } else if (val === 4) {
        return `好`
      }
      return `非常好`
    }
  },
  computed: {},
  methods: {}
}
</script>

<style scoped lang="scss">
@import '../style/orderDetailModule';

.detail-module {
  .repairContainer-titleBox {
    padding: 20px 0;
    margin: 20px 20px 0;
    padding-left: 7px;

    .repairContainer-title {
      width: 72px;
      height: 25px;
      font-weight: 600;
      font-size: 18px;
      color: rgba(0, 0, 0, 0.9);
      line-height: 25px;
      text-align: left;
      font-style: normal;
      position: relative;

      &::after {
        position: absolute;
        top: 5px;
        left: -10px;
        content: '';
        width: 4px;
        height: 16px;
        background-color: #317dff;
      }
    }
  }
}

.detail--title {
  font-family: PingFangSC-Medium;
  font-size: 16px;
  color: rgba(0, 0, 0, 0.9);
  line-height: 22px;
  text-align: left;
  font-style: normal;
  margin-bottom: 16px;
}

.module-content {
  padding: 0 !important;
  min-height: 190px;
  margin-left: 20px;
}

.rate--container {
  margin-top: 2px;
}
</style>
