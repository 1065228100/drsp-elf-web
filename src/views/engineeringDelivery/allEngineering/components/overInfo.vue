<template>
  <div class="all-engineering-overInfo-wrap">
    <el-descriptions border :column="4" labelClassName="base-info-label" contentClassName="base-info-value">
      <el-descriptions-item label="工程描述" :span="4">{{finishInfo.finishDescription || '--'}}</el-descriptions-item>
      <el-descriptions-item label="施工前" :span="2">
         <!-- v-if="isApporve && finishInfo.beforeFileUrls && finishInfo.beforeFileUrls.length" -->
        <div v-if="finishInfo.beforeFileUrls && finishInfo.beforeFileUrls.length">
          <el-image class="finishInfo-img" v-for="item in finishInfo.beforeFileUrls" :key="item" :src="item"
            :preview-src-list="finishInfo.beforeFileUrls">
          </el-image>
        </div>
        <div v-else>暂无施工前图片</div>
      </el-descriptions-item>
      <el-descriptions-item label="施工后" :span="2">
        <!-- v-if="isApporve && finishInfo.afterFileUrls && finishInfo.afterFileUrls.length" -->
        <div v-if="finishInfo.afterFileUrls && finishInfo.afterFileUrls.length">
          <el-image class="finishInfo-img" v-for="item in finishInfo.afterFileUrls" :key="item" :src="item"
            :preview-src-list="finishInfo.afterFileUrls">
          </el-image>
        </div>
        <span v-else>暂无施工后图片</span>
      </el-descriptions-item>
      <el-descriptions-item label="凭证图片" :span="4">
        <!-- v-if="isApporve && finishInfo.voucherFileUrls && finishInfo.voucherFileUrls.length" -->
        <div v-if="finishInfo.voucherFileUrls && finishInfo.voucherFileUrls.length">
          <el-image class="finishInfo-img" v-for="item in finishInfo.voucherFileUrls" :key="item" :src="item"
            :preview-src-list="finishInfo.voucherFileUrls">
          </el-image>
        </div>
        <div v-else>暂无凭证图片</div>
      </el-descriptions-item>
    </el-descriptions>
    
  </div>
</template>

<script>
export default {
  props: ["finishInfo"],
  data () {
    return {
    };
  },

  created() {
    console.log('完工信息', this.finishInfo)
  },

  components: {},

  computed: {},

  methods: {}
}

</script>
<style lang='scss' scoped>
.finishInfo-img {
  width: 80px;
  height: 80px;
  margin: 0 8px 8px 0;
  object-fit: cover;
}
</style>
<style lang="css">
.all-engineering-overInfo-wrap .base-info-label {
    background: #F7F9FC;
    font-weight: 500;
    font-size: 14px;
    color: rgba(34,34,34,0.85);
    text-align: center;
 }
.all-engineering-overInfo-wrap .base-info-value {
    font-weight: 400;
    font-size: 14px;
    color: rgba(51,51,51,0.9);
    padding-left: 24px;
}
</style>