<template>
  <div class="app-container main-page client-contact-page">
    <div class="client-station-select">
      <client-stations @node-change="nodeChange"/>
    </div>
    <div class="page-content">
      <div class="operation-line">
        <div class="title">{{ currentClientName }}</div>
        <div class="operation-box">
          <el-button
            type="primary"
            @click="addMember"
            size="small"
            v-hasPermission="'createContact'"
          >添加成员</el-button>
          <el-button
            type="primary"
            @click="batchAddMember"
            size="small"
            v-hasPermission="'batCreateContact'"
          >批量导入</el-button>
        </div>
      </div>
      <div class="table-content">
        <elf-table
          :data="list"
          :column-rules="tableRules"
          align="left"
          bold-head
          :loading="pageLoading"
        >
          <template slot="operation" slot-scope="scope">
            <el-button type="text" @click="editRow(scope.row)" v-hasPermission="'editContact'">编辑</el-button>
            <el-button type="text" @click="deleteRow(scope.row)" v-hasPermission="'delContact'">删除</el-button>
          </template>
        </elf-table>
        <pagination
          :total="total"
          :pageNo.sync="listQuery.pageNo"
          :pageSize.sync="listQuery.pageSize"
          @pageChange="queryList"
        />
      </div>
    </div>
    <el-dialog
      :title="dialogInfo.isEdit ? '编辑客户联系人' : '新增客户联系人'"
      :visible.sync="dialogInfo.show"
      width="600px"
      custom-class="contentSettingDialog"
      :close-on-click-modal="false"
    >
      <contact-add-edit
        v-if="dialogInfo.show"
        :dialog-info="dialogInfo"
        @cancel="dialogInfo.show = false"
        @success="successAddEdit"
      />
    </el-dialog>
    <el-dialog
      title="批量导入"
      :visible.sync="uploadDialog.show"
      custom-class="contentSettingDialog"
      :close-on-click-modal="false"
    >
      <contacts-upload v-if="uploadDialog.show" @cancel="uploadDialog.show = false"/>
    </el-dialog>
  </div>
</template>

<script>
import ClientStations from '@/components/business/clientStations'
import Utils from '@/utils'
import ElfTable from '@/components/elfTable/index'
import Pagination from '@/components/pagination/index'
import ContactAddEdit from './components/contactAddEdit'
import ContactsUpload from './components/contactsUpload'
import ApiCustomer from '@/apis/customer'

const tableRules = [
  { prop: 'name', label: '姓名' },
  { prop: 'phone', label: '手机号' },
  { prop: 'customerName', label: '所在组织' },
  { prop: 'position', label: '职位' },
  { prop: 'createTime', label: '创建时间', render: (val) => Utils.timeFormat(val, 'YYYY-MM-DD HH:mm') },
  { prop: 'operation', label: '操作', slot: true, fixed: 'right' }
]
export default {
  name: 'clientContact',
  components: { ContactsUpload, ContactAddEdit, Pagination, ElfTable, ClientStations },
  computed: {
    currentClientName() {
      return this.$route.query.customerName
    },
    clientId() {
      return this.$route.query.nodeId
    }
  },
  data() {
    return {
      tableRules,
      list: [],
      total: 0,
      pageLoading: false,
      dialogInfo: {
        show: false,
        isEdit: false,
        contactInfo: ''
      },
      uploadDialog: {
        show: false
      },
      listQuery: {
        pageNo: 1,
        pageSize: 10
      }
    }
  },
  watch: {
    '$route.query.nodeId'() {
      this.queryList()
    }
  },
  mounted() {
    if (this.$route.query && this.$route.query.nodeId) {
      this.queryList()
    }
  },
  methods: {
    //添加成员
    addMember() {
      //添加
      this.dialogInfo.isEdit = false
      this.dialogInfo.contactInfo = null
      this.dialogInfo.show = true
    },
    editRow(row) {
      this.$log('编辑行', row)
      this.dialogInfo.isEdit = true
      this.dialogInfo.contactInfo = row
      this.dialogInfo.show = true
    },
    deleteRow(row) {
      this.$log('删除行', row)
      this.$confirm('是否删除客户联系人 ' + row.name, '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        this.pageLoading = true
        ApiCustomer.deleteCustomerContact({
          id: row.id
        })
          .then(() => {
            this.pageLoading = false
            this.$message.success('删除成功')
            this.queryList()
          })
          .catch((err) => {
            this.pageLoading = false
            err.errMsg && this.$message.error(err.errMsg)
          })
      })
    },
    //成功编辑 或者添加
    successAddEdit() {
      this.dialogInfo.show = false
      this.queryList()
    },
    queryList() {
      this.pageLoading = true
      ApiCustomer.queryCustomerContacts({ ...this.listQuery, id: this.$route.query.nodeId })
        .then((res) => {
          this.pageLoading = false
          this.total = res.total
          this.list = res.result
        })
        .catch((err) => {
          this.pageLoading = false
          err.errMsg && this.$message.error(err.errMsg)
        })
    },
    //批量添加成员
    batchAddMember() {
      this.uploadDialog.show = true
    },
    nodeChange(node) {
      const current = this.$router.currentRoute
      const targetPage = {
        path: current.path,
        query: Object.assign({ ...current.query }, { nodeId: node.id, customerName: node.name })
      }
      if (this.$route.query.nodeId !== node.id) {
        this.$router.replace(targetPage)
      }
    }
  }
}
</script>

<style scoped lang="scss">
.client-contact-page {
  padding: 10px;
  .client-station-select {
    border-right: 1px solid #ccc;
    float: left;
    width: 260px;
  }
  .page-content {
    position: relative;
    margin-left: 260px;
    .operation-line {
      display: flex;
      justify-content: space-between;
      height: 60px;
      padding: 10px 40px 10px 24px;
      border-bottom: 1px solid #ccc;
      align-items: center;
      .title {
        font-size: 16px;
        font-weight: bold;
      }
    }
    .table-content {
      padding: 10px 5px;
    }
  }
}
</style>
