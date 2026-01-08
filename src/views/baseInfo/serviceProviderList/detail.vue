<template>
  <div class="service-provider-detail-wrap contentSetting">
    <backToLastPage style="margin-bottom: 16px" ref="backToLastPage" title="服务商信息" :lastPageUrl="backUrl" />
    <div class="info-wrap">
      <PageTitle :title="`服务商基本信息`">
        <el-button size="small" type="primary" v-hasPermission="'editServiceProvider'" @click="editInfo"
          >编辑</el-button
        >
      </PageTitle>
      <el-descriptions border :column="3">
        <el-descriptions-item label="服务商">{{ curDistributeOrg.name || '--' }}</el-descriptions-item>
        <el-descriptions-item label="统一社会信用代码">{{ curDistributeOrg.creditCode || '--' }}</el-descriptions-item>
        <el-descriptions-item label="行业类型">{{ curDistributeOrg.industryTypeName || '--' }}</el-descriptions-item>
        <el-descriptions-item label="负责人">{{ curDistributeOrg.contactPerson || '--' }}</el-descriptions-item>
        <el-descriptions-item label="手机号">{{ curDistributeOrg.contactTel || '--' }}</el-descriptions-item>
        <el-descriptions-item label="邮箱">{{ curDistributeOrg.contactEmail || '--' }}</el-descriptions-item>
        <el-descriptions-item label="是否本系统租户" :span="3">{{
          tenantStr(curDistributeOrg.tenant)
        }}</el-descriptions-item>
        <el-descriptions-item label="营业执照" :span="3">
          <el-image
            v-if="curDistributeOrg.businessLicense"
            :preview-src-list="[curDistributeOrg.businessLicense]"
            :src="curDistributeOrg.businessLicense"
            style="width: 100px; height: 100px"
          />
          <span v-else>--</span>
        </el-descriptions-item>
        <el-descriptions-item label="证件列表" :span="3">
          <template
            v-if="
              curDistributeOrg.certificates &&
              curDistributeOrg.certificates.length > 0 &&
              curDistributeOrg.certificates[0].certificateUrl
            "
          >
            <div class="info-module-wrap">
              <div class="info-module" v-for="(item, index) in curDistributeOrg.certificates" :key="index">
                <el-image
                  :preview-src-list="[item.certificateUrl]"
                  style="width: 100px; height: 100px; margin-right: 10px; margin-bottom: 10px"
                  :src="item.certificateUrl"
                />
                <div class="text">证书编号: {{ item.certificateCode || '--' }}</div>
                <div class="text">证书名称: {{ item.certificateName || '--' }}</div>
                <div class="text">失效日期: {{ formatDate(item.endTime) }}</div>
              </div>
            </div>
          </template>
          <span v-else>--</span>
        </el-descriptions-item>
        <el-descriptions-item label="详细地址" :span="3">{{
          curDistributeOrg.fullAddress || '--'
        }}</el-descriptions-item>
        <el-descriptions-item label="备注" :span="3">{{ curDistributeOrg.remark || '--' }}</el-descriptions-item>
      </el-descriptions>
    </div>
    <div class="table-wrap">
      <PageTitle :title="`分配机构(${total})`">
        <el-button size="small" type="primary" v-hasPermission="'distributeOrg'" @click="distributeOrg">分配</el-button>
      </PageTitle>
      <form-content
        class="es-common-search-form-content"
        ref="formContent"
        :formTitle="infoFormTitle"
        :formData="searchInfo"
        formLabelWidth="80px"
      >
        <el-button @click="search" size="small" type="primary" class="linear-btn">查询</el-button>
        <el-button size="small" @click="reset">重置</el-button>
      </form-content>
      <elf-table
        ref="tableData"
        align="left"
        :data="tableData"
        :column-rules="tableTitle"
        bold-head
        :loading="tableLoading"
        settingHeader
      >
        <!-- 同步状态 -->
        <template slot="syncStatus" slot-scope="scope">
          <el-tag>{{ syncStatusStr(scope.row.syncStatus) }}</el-tag>
        </template>
      </elf-table>
      <!-- <pagination :total="total" :pageNo.sync="pageInfo.pageNo" :pageSize.sync="pageInfo.pageSize" @pageChange="getTableList" /> -->
      <page
        @pageChange="pageChange"
        @pageSizeChange="pageSizeChange"
        :currentPage="pageInfo.pageNo"
        :pageSize="pageInfo.pageSize"
        :totalSize="total"
        :pageSizes="[10, 20, 30, 40, 50, 100]"
      ></page>
    </div>
    <!-- 编辑服务商 -->
    <content-layer
      class="layer"
      ref="addLayer"
      title="编辑服务商"
      confirmText="确定"
      cancelText="取消"
      @layerConfirm="addLayerConfirm"
      @layerCancel="cancelLayerCancel"
    >
      <add-edit-from ref="addFrom" :infoType="EDIT" :id="id" @editSuccess="editSuccess"></add-edit-from>
    </content-layer>
    <!-- 分配机构 -->
    <content-layer
      class="layer"
      ref="orgLayer"
      title="分配机构"
      confirmText="确定"
      cancelText="取消"
      @layerConfirm="orgLayerConfirm"
      @layerCancel="orgLayerCancel"
    >
      <distributeOrg ref="orgDistribute" :info="curDistributeOrg" @success="distributeOrgSuccess"></distributeOrg>
    </content-layer>
  </div>
</template>

<script>
import { ADD, EDIT, DETAIL } from '@/utils/dataDict.js'
import ElfTable from '@/components/elfTable/index'
import Pagination from '@/components/pagination/contentSettingStyle'
import { orgSearchTitle, orgTableTitle } from './formdes.js'
import ApiServiceProvider from '@/apis/serviceProvider'
import addEditFrom from './addEdit'
import distributeOrg from './distributeOrg'
import PageTitle from '@/components/pageTitle'
import MenuAction from '@/components/menuAction'
import backToLastPage from '@/components/backToLastPage/index'
export default {
  data() {
    return {
      backUrl: '/baseInfo/serviceProviderList',
      id: this.$route.query.id,
      total: 0,
      tableLoading: false,
      infoFormTitle: orgSearchTitle,
      // currentApply: '', //当前正在审核的内容
      searchInfo: {
        serviceProviderId: this.$route.query.id,
        orgName: '',
        orgType: '',
        syncStatus: ''
      },
      curDistributeOrg: {},
      pageInfo: {
        pageNo: 1, // 当前页数
        pageSize: 10, // 每页数量
        total: 0 // 总页数
      },
      tableTitle: orgTableTitle,
      tableData: [],
      ADD,
      EDIT,
      DETAIL
    }
  },

  created() {
    this.getTableList()
    this.getDetailInfo()
    this.getOrgType()
  },

  components: {
    Pagination,
    ElfTable,
    addEditFrom,
    distributeOrg,
    PageTitle,
    MenuAction,
    backToLastPage
  },

  computed: {},

  methods: {
    // 获取详情
    getDetailInfo() {
      console.log('getDetailInfo')
      ApiServiceProvider.externalServiceProviderDetail({ id: this.id }).then((res) => {
        console.log('getDetailInfo-res', res)
        let infoFormData = res
        // 处理位置信息
        infoFormData.areaCodeList = [
          infoFormData.province.areaName + '/' + infoFormData.province.areaId,
          infoFormData.city.areaName + '/' + infoFormData.city.areaId,
          infoFormData.county.areaName + '/' + infoFormData.county.areaId
        ]
        // 处理详细地址信息
        if (infoFormData.fullAddress.includes('$')) {
          let address = infoFormData.fullAddress.replace(/\$/g, ' ')
          infoFormData.fullAddress = address
        }
        // 证书信息
        // if (infoFormData.certificates || infoFormData.certificates.length == 0) {
        //   infoFormData.certificates = [{
        //     certificateName: '',
        //     certificateUrl: '',
        //   }]
        // }
        //证件照
        // if (infoFormData.businessLicense && infoFormData.businessLicense.length > 0) {
        //   infoFormData.businessLicense = [{url: infoFormData.businessLicense}]
        // }
        // 备注
        // infoFormData.memo = infoFormData.remark
        this.curDistributeOrg = infoFormData
        console.log('this.curDistributeOrg', this.curDistributeOrg)
      })
    },
    // 分配机构
    distributeOrg(data) {
      this.$refs.orgLayer.layerToggle()
    },
    // 分配机构成功
    distributeOrgSuccess() {
      this.$refs.orgLayer.layerToggle()
      this.getTableList()
    },
    // 分配机构确认
    orgLayerConfirm() {
      this.$refs.orgDistribute.layerConfirm()
    },
    // 分配机构取消
    orgLayerCancel() {
      this.$refs.orgLayer.layerToggle()
    },
    editInfo() {
      this.$refs.addLayer.layerToggle()
    },
    // 重置参数
    reset() {
      this.pageInfo.pageNo = 1
      this.searchInfo.orgName = ''
      this.searchInfo.orgType = ''
      this.searchInfo.syncStatus = ''
      this.getTableList()
    },
    // 搜索列表
    search() {
      this.pageInfo.pageNo = 1
      this.getTableList()
    },
    // 分页——当前页数变换
    pageChange(page) {
      this.pageInfo.pageNo = page
      this.getTableList()
    },
    pageSizeChange(page) {
      this.pageInfo.pageNo = 1
      this.pageInfo.pageSize = page
      this.getTableList()
    },

    async getTableList() {
      this.tableLoading = true
      // this.btnLoading = true
      let reqData = Object.assign({}, this.pageInfo, this.searchInfo)
      console.log('reqData', reqData, this.searchInfo)
      await ApiServiceProvider.externalServiceProviderOrgPage(reqData)
        .then((res) => {
          this.tableLoading = false
          // res.result.forEach(item => {
          //   item.orderDesc = item.orderDesc.replace(/\n/g, "<br>");
          // })
          this.tableData = res.result || []
          this.total = res.total || 0
        })
        .catch((err) => {
          this.tableLoading = false
          err.errMsg && this.$message.error(err.errMsg)
        })
    },
    addLayerConfirm() {
      // console.log('this.$refs.addFrom', this.$refs.addFrom)
      this.$refs.addFrom.layerConfirm()
    },
    cancelLayerCancel() {
      this.$refs.addLayer.layerToggle()
    },
    editSuccess() {
      this.getTableList()
      this.getDetailInfo()
      this.$refs.addLayer.layerToggle()
    },
    // 机构类型
    getOrgType() {
      ApiServiceProvider.getDictionaryValueList({ dictionaryCode: 'jg_lx' }).then((res) => {
        console.log('getOrgType', res)
        let list = res.map((e) => {
          return {
            label: e.enumName,
            data: e.enumValue
          }
        })
        // this.fwsTypeList = list || []
        this.$formDesDyn(this.infoFormTitle, 'orgType', list)
      })
    },
    formatDate(data) {
      if (this.$isEmpty(data)) {
        return '--'
      }
      let str = this.$formatDate(data, 'yyyy-MM-dd')
      return str
      // let str = this.$formatDate
    },
    tenantStr(data) {
      if (this.$isEmpty(data)) {
        return '--'
      }
      if (data) {
        return '是'
      } else {
        return '否'
      }
    },
    syncStatusStr(data) {
      if (this.$isEmpty(data)) {
        return '--'
      }
      if (data) {
        return '已同步'
      } else {
        return '未同步'
      }
    }
  }
}
</script>
<style lang="scss" scoped>
.service-provider-detail-wrap {
  .info-wrap {
    background-color: #fff;
    padding: 20px 20px 20px;
    border-radius: 8px;
    margin: 0 20px 20px;
  }

  .table-wrap {
    background-color: #fff;
    padding: 20px 20px 20px;
    border-radius: 8px;
    margin: 0 20px 20px;
  }

  .info-module-wrap {
    display: flex;
    flex-wrap: wrap;

    .info-module {
      margin-right: 10px;
      margin-bottom: 10px;
    }
  }
}
</style>
