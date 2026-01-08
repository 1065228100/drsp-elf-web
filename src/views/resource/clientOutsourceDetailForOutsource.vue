<template>
  <div class="app-container main-page">
    <div class="detail-title">企业外包商详情</div>
    <div class="form-list-box">
      <div class="info-line">
        <span class="title">企业名称:</span>
        <div class="val">{{ detailInfo.name }}</div>
      </div>
      <div class="info-line">
        <span class="title">经办人:</span>
        <div class="val">{{ detailInfo.operator }}</div>
      </div>
      <div class="info-line">
        <span class="title">经办人手机:</span>
        <div class="val">{{ detailInfo.operatorPhone }}</div>
      </div>
      <div class="info-line">
        <span class="title">企业法人:</span>
        <div class="val">{{ detailInfo.legal }}</div>
      </div>
      <div class="info-line">
        <span class="title">联系地址:</span>
        <div class="val">{{ Utils.getPCAAddress(detailInfo.address) }}</div>
      </div>
      <div class="info-line">
        <span class="title"></span>
        <div class="val">{{ Utils.getDetailAddress(detailInfo.address) }}</div>
      </div>
      <div class="hold-line" />
      <div class="info-line">
        <span class="title">开户行:</span>
        <div class="val">{{ detailInfo.bank }}</div>
      </div>
      <div class="info-line">
        <span class="title">开户行账号:</span>
        <div class="val">{{ detailInfo.bankAccount }}</div>
      </div>
      <div class="info-line">
        <span class="title">税号:</span>
        <div class="val">{{ detailInfo.taxNo }}</div>
      </div>
      <div class="hold-line" />
      <div class="info-line">
        <span class="title">营业执照:</span>
        <div class="val image-list">
          <media-viewer  v-if="detailInfo.license" :url-list="[detailInfo.license]"/>
          <span v-else>无</span>
        </div>
      </div>
      <div class="info-line">
        <span class="title">资质证书: </span>
        <div class="val image-list">
          <media-viewer :url-list="detailInfo.certificateList"/>
        </div>
      </div>
      <div class="hold-line" />
      <div class="info-line">
        <span class="title">服务能力:</span>
        <div class="val">
          <el-checkbox-group :value="detailInfo.scopes" v-if="detailInfo.scopes" disabled>
            <el-checkbox v-for="(item, index) in serverTags" :key="index" :label="item.id">
              {{ item.value }}
            </el-checkbox>
          </el-checkbox-group>
        </div>
      </div>
      <div class="hold-line" />
      <div class="info-line">
        <span class="title">服务区域:</span>
        <div class="val">
          <template v-for="(item, index) in detailInfo.serviceAreaList || []">
            <area-selection
              class="area-selection"
              disabled
              :key="index"
              level="city"
              :province-id.sync="item.province"
              :city-id.sync="item.city"
            />
          </template>
        </div>
      </div>
      <div class="back-line info-line">
        <el-button type="primary" @click="edit" v-if="enableEdit">编辑</el-button>
      </div>
    </div>
  </div>
</template>

<script>
import ApiOutsource from '@/apis/outsource'
import Utils from './../../utils'
import ApiFoundation from '@/apis/foundation'
import { DictTypeList } from '../../config/enums'
import AreaSelection from '../../components/areaSelection/index'
import MediaViewer from "@/components/mediaViewer";

export default {
  name: 'clientOutsourceDetail',
  components: {MediaViewer, AreaSelection },
  data() {
    return {
      Utils,
      loading: false,
      serverTags: [],
      detailInfo: {}
    }
  },
  computed: {
    outsourcerId() {
      if (this.$store.getters.userRole === 'outsource') {
        return this.$store.getters.outsourceId
      }
      return this.$route.query.outsourcerId
    },
    enableEdit() {
      return this.detailInfo.status !== 2
    }
  },
  mounted() {
    this.queryOutsourceDetail()
    this.querySeverList()
  },
  methods: {
    querySeverList() {
      this.loading = true
      ApiFoundation.dictListType({ type: DictTypeList.OutsourcerScopeType })
        .then((res) => {
          this.loading = false
          this.serverTags = res.result
        })
        .catch((err) => {
          this.loading = false
          err.errMsg && this.$message.error(err.errMsg)
        })
    },
    queryOutsourceDetail() {
      this.loading = true
      ApiOutsource.enterpriseOutsourceDetail({ outsourcerId: this.outsourcerId })
        .then((res) => {
          this.loading = false
          this.detailInfo = Object.assign({}, this.detailInfo, res)
        })
        .catch((err) => {
          this.loading = false
          err.errMsg && this.$message.error(err.errMsg)
        })
    },
    edit() {
      this.$router.push({ path: '/outsource/edit', query: { isEdit: true, outsourcerId: this.outsourcerId } })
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
    .back-line {
      padding: 40px 0;
    }
  }
}
</style>
