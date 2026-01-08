<template>
  <div>
    <backToLastPage title="客户信息" ref="backToLastPage" :lastPageUrl="backUrl" class="backToLastPage--row" />
    <div class="app-container main-page service-station-page contentSetting">
      <div class="row-container">
        <PageTitle :title="`客户基本信息`" style="padding-top: 16px;">
          <el-button type="primary" @click="editInfo" v-hasPermission="'edit'">编辑</el-button>
        </PageTitle>
        <baseInfo ref="baseInfo" @getTableData="getTableData" />
      </div>
      <div class="row-container">
        <PageTitle :title="`网点信息`" style="padding-top: 16px;"></PageTitle>
        <netInfo ref="netInfo" />
      </div>
    </div>

    <!-- 编辑客户 -->
    <content-layer class="layer" ref="addLayer" title="编辑客户" confirmText="确定" cancelText="取消"
      @layerConfirm="addLayerConfirm" @layerCancel="cancelLayerCancel" width="600px">
      <add-edit-from ref="addFrom" :infoType="EDIT" :id="id" @editSuccess="editSuccess"></add-edit-from>
    </content-layer>
  </div>
</div></template>

<script>
import PageTitle from '@/components/pageTitle'
import baseInfo from './components/baseInfo'
import netInfo from './components/netInfo'
import backToLastPage from '@/components/backToLastPage/index'
import { EDIT } from '@/utils/dataDict.js'
import addEditFrom from '../customeList/addEdit'
export default {
  name: 'serviceStation',
  components: { PageTitle, baseInfo, netInfo, backToLastPage, addEditFrom },
  data() {
    return {
      backUrl: '/baseInfo/customeList',
      EDIT,
      id: this.$route.query.id
    }
  },
  computed: {},
  mounted() { },
  created() { },
  methods: {
    editInfo() {
      this.$refs.addLayer.layerToggle()
    },
    addLayerConfirm() {
      this.$refs.addFrom.layerConfirm()
    },
    cancelLayerCancel() {
      this.$refs.addLayer.layerToggle()
    },
    editSuccess() {
      this.$refs.baseInfo.getDetailInfo()
      this.$refs.addLayer.layerToggle()
    },
    getTableData(id) {
      this.$refs.netInfo.setCustomerTenantId(id)
    }
  }
}
</script>

<style scoped lang="scss">
.app-container {
  margin-top: 0 !important;
  padding-top: 0;
  background-color: #fff;
}

.main-page {
  background: unset;
  padding: 0;

  .row-container {
    border-radius: 8px;
    box-shadow: 0px 2px 10px 0px rgba(12, 31, 80, 0.08);
    background-color: #ffffff;
    overflow: hidden;
    color: #303133;
    padding: 0 20px 20px 20px;
    margin: 0 20px 18px;
  }
}

.backToLastPage--row {
  margin-bottom: 16px;
}
</style>
