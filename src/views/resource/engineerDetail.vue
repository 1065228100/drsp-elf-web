<template>
  <div class="engineer-detail el-container contentSetting">
    <el-card class="card-box" v-cLoading="loading">
      <div class="header-line" slot="header">
        <span class="header-title">工程师详情</span>
        <div>
          <el-button type="primary" size="small" @click="dialogInfo.show = true">编辑</el-button>
        </div>
      </div>
      <div class="card-content">
        <div class="engineer-info">
          <div class="info-line">
            <div class="line-t">姓名：</div>
            <div class="line-v">{{ engineerDetail.name }}</div>
          </div>
          <div class="info-line">
            <div class="line-t">联系方式：</div>
            <div class="line-v">{{ engineerDetail.phone }}</div>
          </div>
          <div class="info-line">
            <div class="line-t">所属站点：</div>
            <div class="line-v">{{ engineerDetail.providerName }}</div>
          </div>
          <div class="info-line">
            <div class="line-t">实名状态：</div>
            <div class="line-v">{{ engineerDetail.authStatus === 1 ? '已完成' : '未完成' }}</div>
          </div>
          <div class="info-line">
            <div class="line-t">创建时间：</div>
            <div class="line-v">{{ engineerDetail.createTime | timeFormat('YYYY-MM-DD') }}</div>
          </div>
          <div class="info-line">
            <div class="line-t">累计接单：</div>
            <div class="line-v">{{ engineerDetail.orderAllNum }}</div>
          </div>
          <div class="info-line">
            <div class="line-t">完成订单：</div>
            <div class="line-v">{{ engineerDetail.orderFinishNum }}</div>
          </div>
        </div>
        <div class="approve-status">
          <div class="approve-line">
            <div class="approve-title">备案记录</div>
            <div class="auth-mark" v-if="engineerDetail.authStatus !== 1">(工程师未完成实名)</div>
            <div class="approve-btn-box" v-if="engineerDetail.authStatus === 1">
              <el-button type="text" icon="el-icon-plus" @click="showApprove = true">添加备案</el-button>
            </div>
          </div>
          <div class="approve-list" v-if="engineerDetail.authStatus === 1">
            <elf-table class="elf-table" :data="approveList" :column-rules="tableRules" is-sort align="left" bold-head>
              <template slot="status" slot-scope="{ row }">
                <el-tag :type="row.status === 0 ? 'success' : row.status === 1 ? 'primary' : 'warning'" size="small">
                  {{ row.status === 0 ? '审核中' : row.status === 1 ? '审核通过' : '审核拒绝' }}
                </el-tag>
              </template>
            </elf-table>
          </div>
        </div>
      </div>
    </el-card>
    <el-dialog title="编辑工程师" :visible.sync="dialogInfo.show" width="500px" custom-class="contentSettingDialog"
      :close-on-click-modal="false">
      <engineer-add-edit v-if="dialogInfo.show" :dialog-info="dialogInfo" @cancel="dialogInfo.show = false"
        @success="successEdit" />
    </el-dialog>
    <el-dialog title="工程师备案" :visible.sync="showApprove" width="900px" custom-class="contentSettingDialog"
      :close-on-click-modal="false">
      <engineer-approve :user-no="userNo" :engineer-name="engineerDetail.name" :provider-id="providerId"
        :approve-list="approveList" :able-client-list="ableClientList" @cancel="showApprove = false"
        @success="successBack" />
    </el-dialog>
  </div>
</template>

<script>
import ApiEngineer from '@/apis/engineer'
import ApiExternal from '@/apis/external'
import Utils from '@/utils'
import ElfTable from '@/components/elfTable/index'
import EngineerApprove from './components/engineerApprove'
import EngineerAddEdit from './components/engineerAddEdit'

const tableRules = [
  { label: '客户名称', prop: 'name', path: 'customer.name' },
  { label: '客户code', prop: 'code', path: 'customer.code' },
  { label: '联系人', prop: 'contact', path: 'customer.contact' },
  { label: '联系电话', prop: 'contactTel', path: 'customer.contactTel' },
  { label: '地址', prop: 'address', path: 'customer.address', render: (val) => Utils.getFullAddress(val), width: 160 },
  { label: '审核状态', prop: 'status', slot: true },
  { label: '提交时间', prop: 'createTime', render: (val) => Utils.timeFormat(val, 'YYYY-MM-DD HH:mm'), width: 140 },
  {
    label: '审核时间',
    prop: 'modifyTime',
    render: (val, row) => (row.status ? Utils.timeFormat(val, 'YYYY-MM-DD HH:mm') : '暂未审核'),
    width: 140
  }
]

export default {
  name: 'engineerDetail',
  components: { EngineerAddEdit, EngineerApprove, ElfTable },
  data() {
    return {
      loading: false,
      tableRules,
      approveList: [],
      ableClientList: [],
      engineerDetail: {},
      showApprove: false,
      showEdit: false,
      dialogInfo: {
        isEdit: true,
        show: false,
        engineerInfo: {}
      }
    }
  },
  computed: {
    id() {
      return this.$route.query.id
    },
    providerId() {
      return this.$route.query.providerId
    },
    userNo() {
      return this.$route.query.userNo
    }
  },
  created() {
    this.queryDetail()
    this.queryApproveRecord()
    this.queryAbleClientList()
  },
  methods: {
    queryDetail() {
      this.loading = true
      ApiEngineer.engineerDetail({ id: this.id })
        .then((res) => {
          this.loading = false
          this.engineerDetail = res || {}
          this.dialogInfo.engineerInfo = res || {}
        })
        .catch((err) => {
          this.loading = false
          err.errMsg && this.$message.error(err.errMsg)
        })
    },
    successBack() {
      this.showApprove = false
      this.queryApproveRecord()
      this.queryAbleClientList()
    },
    successEdit() {
      this.dialogInfo.show = false
      this.queryDetail()
    },
    async queryAbleClientList() {
      const response = await ApiExternal.customerTree({ engineerId: this.userNo, source: 'bank' })
      this.ableClientList = response.result
    },
    async queryApproveRecord() {
      const response = await ApiExternal.engineerApproveRecord({ id: this.id })
      this.approveList = response.result || []
    }
  }
}
</script>

<style scoped lang="scss">
.card-box {
  width: 100%;

  .header-line {
    display: flex;
    justify-content: space-between;

    .header-title {
      font-weight: bold;
      font-size: 16px;
      line-height: 33px;
      height: 32px;
    font-family: PingFangSC-Medium;
      color: #333;
    }
  }

  .card-content {
    padding: 0 20px;
  }

  .engineer-info {
    font-size: 16px;

    .info-line {
      display: flex;
      font-weight: bold;
      padding: 8px 0;

      .line-t {
        width: 80px;
        font-size: 14px;
        font-family: PingFangSC-Regular, PingFang SC;
        font-weight: 400;
        color: #666;
        text-align: right;
      }

      .line-v {
        flex: 1;
        font-size: 14px;
        font-family: PingFangSC-Regular, PingFang SC;
        font-weight: 400;
        color: #333;
      }
    }
  }

  .approve-status {
    margin-top: 22px;

    .approve-line {
      display: flex;
      align-items: flex-end;

      .approve-title {
        font-size: 16px;
        font-weight: bold;
      }

      .auth-mark {
        font-size: 16px;
        color: #999;
      }

      .approve-btn-box {
        margin-left: 20px;

        .el-button {
          padding: 5px 0;
        }
      }
    }

    .approve-list {
      .elf-table {
        padding: 20px 0;
      }
    }
  }
}
</style>
