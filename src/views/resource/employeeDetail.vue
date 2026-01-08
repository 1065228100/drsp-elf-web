<template>
  <div class="app-container main-page">
    <div class="detail-title">企业外包商详情</div>
    <div class="form-list-box">
      <div class="info-line">
        <span class="title">企业名称:</span>
        <div class="val">{{ detailInfo.name }}</div>
      </div>
      <div class="info-line">
        <span class="title">外包商:</span>
        <div class="val">{{ outsourceName }}</div>
      </div>
      <div class="hole-line" />
      <div class="info-line">
        <span class="title">营业执照:</span>
        <div class="val image-list">
          <media-viewer :url-list="[detailInfo.license]"/>
        </div>
      </div>
      <div class="info-line">
        <span class="title">资质证书: </span>
        <div class="val image-list">
          <media-viewer :url-list="detailInfo.certificateList"/>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import ApiOutsource from '@/apis/outsource'
import MediaViewer from "@/components/mediaViewer";

export default {
  name: 'employeeDetail',
  components: {MediaViewer},
  data() {
    return {
      loading: false,
      detailInfo: {}
    }
  },
  computed: {
    employeeId() {
      return this.$route.query.employeeId
    },
    type() {
      return this.$route.query.type
    },
    outsourceName() {
      return this.$route.query.outsourceName
    },
    outsourceId() {
      return this.$route.query.outsourceId
    }
  },
  methods: {
    queryEmployeeDetail() {
      this.loading = true
      ApiOutsource.employeeDetail({ id: this.employeeId })
        .then((res) => {
          this.loading = false
          this.detailInfo = res
        })
        .catch((err) => {
          this.loading = false
          err.errMsg && this.$message.error(err.errMsg)
        })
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
      padding: 5px 0;
      display: flex;
      font-size: 15px;
      .title {
        width: 100px;
        color: #333;
      }
      .val {
        font-weight: bold;
        .area-selection {
          overflow-y: hidden;
          margin-bottom: 10px;
        }
      }
    }
    .hold-line {
      padding: 10px 0;
    }
  }
}
</style>
