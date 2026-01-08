<template>
  <div class="main-page app-container">
    <div class="detail-title">合同详情</div>
    <div class="form-list-box" v-cLoading="loading">
      <div class="info-line">
        <span class="title">合同类型:</span>
        <div class="val">{{ detailInfo.type }}</div>
      </div>
      <div class="info-line">
        <span class="title">关联项目:</span>
        <div class="val">{{ detailInfo.orderName }}</div>
      </div>
      <div class="info-line">
        <span class="title">外包商:</span>
        <div class="val">{{ detailInfo.outsourcerName }}</div>
      </div>
      <div class="info-line">
        <span class="title">合同金额:</span>
        <div class="val">￥ {{ detailInfo.contractAmount }}</div>
      </div>
      <div class="info-line">
        <span class="title">签署日期:</span>
        <div class="val">{{ detailInfo.signingDate }}</div>
      </div>
      <div class="info-line">
        <span class="title">到期日期:</span>
        <div class="val">{{ detailInfo.expireDate }}</div>
      </div>
      <div class="info-line">
        <span class="title">合同附件:</span>
        <div class="val enclosure">
          <template v-for="(item, index) in detailInfo.contractAttachList">
            <div class="file-item" :key="index">
              <span>{{ item.fileName }}</span>
              <el-button @click="tapDownload(item)" type="text">下载</el-button>
            </div>
          </template>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import ApiContract from '@/apis/contract'

export default {
  name: 'contractDetail',
  data() {
    return {
      loading: false,
      detailInfo: {}
    }
  },
  computed: {
    contractId() {
      return this.$route.query.contractId
    }
  },
  mounted() {
    this.queryDetail()
  },
  methods: {
    queryDetail() {
      this.loading = true
      ApiContract.contractDetail({ id: this.contractId })
        .then((res) => {
          this.loading = false
          this.$log(res)
          this.detailInfo = res
        })
        .catch((err) => {
          this.loading = false
          err.errMsg && this.$message.error(err.errMsg)
        })
    },
    tapDownload(item) {
      //点击下载
      window.open(item.uri)
    }
  }
}
</script>

<style scoped lang="scss">
.app-container {
  .detail-title {
    padding: 0 10px 20px;
    font-weight: bold;
    font-size: 18px;
  }
  .form-list-box {
    padding: 10px;
    .info-line {
      padding: 8px 0;
      display: flex;
      font-size: 15px;
      .title {
        width: 100px;
        color: #333;
      }
      .val {
        font-weight: bold;
        &.enclosure {
          .file-item {
            display: flex;
            height: 30px;
            align-items: center;
            color: #999;
            justify-content: space-between;
            width: 300px;
          }
        }
      }
    }
    .hold-line {
      padding: 10px 0;
    }
  }
}
</style>
