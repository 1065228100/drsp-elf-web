<template>
  <div>
    <el-descriptions border :column="3">
      <el-descriptions-item label="客户名称">{{ curDistributeOrg.name || '--' }}</el-descriptions-item>
      <el-descriptions-item label="统一社会信用代码">{{ curDistributeOrg.creditCode || '--' }}</el-descriptions-item>
      <el-descriptions-item label="客户类型">{{ curDistributeOrg.industryTypeName || '--' }}</el-descriptions-item>
      <el-descriptions-item label="负责人">{{ curDistributeOrg.contactPerson || '--' }}</el-descriptions-item>
      <el-descriptions-item label="手机号">{{ curDistributeOrg.contactTel || '--' }}</el-descriptions-item>
      <el-descriptions-item label="邮箱">{{ curDistributeOrg.contactEmail || '--' }}</el-descriptions-item>
      <el-descriptions-item label="是否本系统租户" :span="3">{{ tenantStr(curDistributeOrg.tenant) }}</el-descriptions-item>
      <el-descriptions-item label="营业执照" :span="3">
        <el-image
          v-if="curDistributeOrg.businessLicense"
          :src="curDistributeOrg.businessLicense"
          style="width: 100px; height: 100px;"
        />
        <span v-else>--</span>
      </el-descriptions-item>
      <el-descriptions-item label="详细地址" :span="3">{{ curDistributeOrg.fullAddress || '--' }}</el-descriptions-item>
      <el-descriptions-item label="备注" :span="3">{{ curDistributeOrg.remark || '--' }}</el-descriptions-item>
    </el-descriptions>
  </div>
</template>

<script>
import ApiCustomerServiceProvider from '@/apis/customerServiceProvider'
export default {
  data() {
    return {
      curDistributeOrg: {}
    }
  },

  created() {
    this.getDetailInfo()
  },
  computed: {
    orderId() {
      return this.$route.query.id
    }
  },

  methods: {
    // 获取详情
    getDetailInfo() {
      ApiCustomerServiceProvider.customerServiceProviderDetail({ id: this.orderId }).then((res) => {
        let infoFormData = res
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
        this.curDistributeOrg = infoFormData
        this.$emit('getTableData', infoFormData.customerTenantId)
      })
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
    }
  }
}
</script>