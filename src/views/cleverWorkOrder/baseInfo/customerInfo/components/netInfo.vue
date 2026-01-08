<template>
  <div class="container-cont">
    <div class="page-content">
      <div class="filter-line-container">
        <el-form class="filter-line-form" size="small">
          <el-form-item>
            <el-input style="width: 180px" v-model="listQuery.name" placeholder="请输入网点名称" clearable />
          </el-form-item>
          <el-form-item>
            <el-select v-model="listQuery.type" style="width: 180px" clearable placeholder="请选择网点类型"
              popper-class="contentSettingPopper">
              <el-option v-for="item in typeList" :key="item.id" :label="item.name" :value="item.id"></el-option>
            </el-select>
          </el-form-item>
          <el-form-item>
            <el-button type="primary" @click="searchData">查询</el-button>
            <el-button type="primary" @click="resetData">重置</el-button>
          </el-form-item>
        </el-form>
      </div>
      <div class="tableContainer">
        <elf-table :column-rules="tableRules" :loading="tableLoading" bold-head :data="list" align="left" settingHeader>
          <template slot-scope="scope" slot="type">{{ formatType(scope.row.type) }}</template>
          <template slot-scope="scope" slot="address">{{ formatAddress(scope.row.address) }}</template>
        </elf-table>
      </div>
      <pagination :total="total" :pageNo.sync="listQuery.pageNo" :pageSize.sync="listQuery.pageSize"
        @pageChange="queryList" padding="20px 0 0 0" />
    </div>
  </div>
</template>

<script>
import Pagination from '@/components/pagination/contentSettingStyle'
import ElfTable from '@/components/elfTable'
import ApiRepair from '@/apis/repair'
import ApiCustomerServiceProvider from '@/apis/customerServiceProvider'
import ApiDevice from '@/apis/device'
import ApiOrder from '@/apis/order'
import downLoadFile from '@/utils/downLoadFile'
import ApiCustomer from '@/apis/customer'
import ExportDialog from '@/views/order/components/exportDialog.vue'
import PageTitle from '@/components/pageTitle'
import { tableRules } from './formdes'
import Utils from '@/utils'
export default {
  name: 'operationRepairOrderList',
  components: { Pagination, ElfTable, ExportDialog, PageTitle },
  props: ['isReadyConfirm'],
  data() {
    return {
      list: [],
      tableRules,
      tableLoading: false,
      total: 0,
      listQuery: {
        pageNo: 1,
        pageSize: 10,
        name: '',
        type: ''
      },
      SourceList: [],
      typeList: [
        { id: 0, name: '总行' },
        { id: 1, name: '分行' },
        { id: 2, name: '支行' },
        { id: 3, name: '营业网点' },
        { id: 4, name: '离行自助' }
      ],
      customerTenantId: null
    }
  },
  mounted() { },
  watch: {},
  computed: {},
  methods: {
    formatAddress(val) {
      return Utils.getDetailAddress(val)
    },
    formatType(type) {
      let obj = this.typeList.find((x) => {
        return x.id == type
      })
      if (obj) {
        return obj.name
      }
      return '--'
    },
    getSourceName(key) {
      const source = this.SourceList.find((item) => item.key === key)
      return source ? source.name : '-'
    },
    searchData() {
      this.listQuery.pageNo = 1
      this.queryList()
    },
    resetData() {
      this.listQuery.name = ''
      this.listQuery.type = ''
      this.searchData()
    },
    toggleShowMore() {
      this.isShowMoreSearch = !this.isShowMoreSearch
    },
    clearTreeData() {
      this.$refs.orgStationRef.setCheckedKeys([])
    },
    getTreeData(data) {
      for (let i = 0; i < data.length; i++) {
        if (data[i].children.length < 1) {
          // 最后一级没有数据将children变成undefined
          data[i].children = undefined
        } else {
          // children不为空时继续调用该方法
          this.getTreeData(data[i].children)
        }
      }
      return data
    },
    changeDevice() {
      this.listQuery.faultTypeId = ''
      this.deviceFaultList = []
      if (this.listQuery.deviceNameId) {
        ApiDevice.deviceFaultList({ type: 3, pid: this.listQuery.deviceNameId })
          .then((res) => {
            this.deviceFaultList = res.result
          })
          .catch((err) => {
            err.errMsg && this.$message.error(err.errMsg)
          })
      }
    },
    //点击新建工单
    tapNewOrder() {
      this.$router.push('/repairOrder/operationRepairCreate')
    },
    reQueryList() {
      this.listQuery.pageNo = 1
      this.queryList()
    },
    setCustomerTenantId(id) {
      this.customerTenantId = id
      this.queryList()
    },
    queryList() {
      this.tableLoading = true
      let param = {
        pageNo: this.listQuery.pageNo,
        pageSize: this.listQuery.pageSize,
        customerTenantId: this.customerTenantId,
        name: this.listQuery.name,
        type: this.listQuery.type
      }
      ApiCustomerServiceProvider.customerServiceProviderOrgPage({ ...param })
        .then((res) => {
          this.tableLoading = false
          this.list = res.result || []
          this.total = res.total || 0
        })
        .catch((err) => {
          this.tableLoading = false
          err.errMsg && this.$message.error(err.errMsg)
        })
    }
  }
}
</script>

<style scoped lang="scss">
.order-page {
  padding: 0;

  .order-title-line {
    height: 64px;
    padding: 15px 20px;
    display: flex;
    justify-content: space-between;
    border-bottom: 1px solid #ccc;

    .title {
      height: 34px;
      line-height: 34px;
      font-weight: bold;
      font-size: 16px;
    }
  }

  .tip-alert {
    font-size: 14px;

    i {
      font-size: 14px;
    }

    .alert-link {
      padding: 0;
      margin-left: 20px;
    }
  }

  .el-button--primary {
    vertical-align: top;
  }
}

.el-form-item {
  margin-right: 10px;
}

.querySubDiv {
  text-align: right;
  padding: 0 10px 10px 0;
}

.tableContainer {
  padding: 0;
}

.container-cont {
  padding: 0;
}

.contentSetting .page-content {
  padding-bottom: 0;
}

/deep/ .el-form-item--small.el-form-item {
  margin-bottom: 16px !important;
}
</style>
