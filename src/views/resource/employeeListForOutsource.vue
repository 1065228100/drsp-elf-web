<template>
  <div class="app-container main-page">
    <div class="client-operation-line">
      <div class="client">外包商: {{ outsourceName }}</div>
      <div class="operation-box">
        <el-button type="primary" size="small" @click="batchDialogInfo.show = true">批量导入</el-button>
        <el-button type="primary" size="small" @click="employeeAdd">人员备案</el-button>
        <el-button type="default" @click="tapBack" size="small">返回</el-button>
      </div>
    </div>
    <div class="table-box">
      <elf-table
        :column-rules="tableRules"
        :data="list"
        :loading="tableLoading"
        bold-head
        align="left"
      >
        <template slot="idCard" slot-scope="scope">
          <el-button type="text" @click="tapViewerIdCard(scope.row)">2</el-button>
        </template>
        <template slot="insuranceList" slot-scope="scope">
          <el-button type="text" @click="tapViewerInsurance(scope.cell)">
            {{
            (Array.isArray(scope.cell) && scope.cell.length) || 0
            }}
          </el-button>
        </template>
        <template slot="operation" slot-scope="scope">
          <el-button type="text" v-if="scope.row.status !== 2" @click="tapEdit(scope.row)">编辑</el-button>
        </template>
      </elf-table>
      <pagination
        :total="total"
        :pageNo.sync="listQuery.pageNo"
        :pageSize.sync="listQuery.pageSize"
        @pageChange="queryList"
      />
    </div>
    <el-dialog
      title="批量添加"
      :visible.sync="batchDialogInfo.show"
      custom-class="contentSettingDialog"
      :close-on-click-modal="false"
    >
      <el-form label-width="120px" size="small" v-cLoading="batchDialogInfo.loading">
        <el-form-item label="文件">
          <sheet-upload @changeFile="(val) => (batchFile = val)"/>
        </el-form-item>
        <el-form-item>
          <el-button @click="batchDialogInfo.show = false">取消</el-button>
          <el-button @click="sureBatchUpload" type="primary">确定</el-button>
        </el-form-item>
      </el-form>
    </el-dialog>
    <media-previewer v-if="showViewer" @onClose="showViewer = false" :url-list="viewerImgUrls"/>
  </div>
</template>

<script>
import ApiOutsource from '@/apis/outsource'
import Utils from '@/utils'
import ElfTable from '@/components/elfTable/index'
import Pagination from '@/components/pagination/index'
import { OutsourceStatusList, XhrContentTypes } from '@/config/enums'
import SheetUpload from '@/components/sheetUpload/index'
import MediaPreviewer from '@/components/mediaViewer/mediaPreviewer'

const tableRules = [
  { label: '姓名', prop: 'name' },
  { label: '联系电话', prop: 'phone' },
  { label: '身份证号', prop: 'cardNo' },
  { label: '联系地址', prop: 'address', render: (val) => Utils.getPCAAddress(val) },
  { label: '详细地址', prop: 'address', render: (val) => Utils.getDetailAddress(val) },
  { label: '身份证图片', prop: 'idCard', slot: true },
  { label: '保险证明', prop: 'insuranceList', slot: true },
  {
    label: '状态',
    prop: 'status',
    render: (val) => {
      let item = OutsourceStatusList.find((item) => item.code === val)
      return item && item.value
    }
  },
  { label: '添加时间', prop: 'createTime', render: (val) => Utils.timeFormat(val, 'YYYY-MM-DD HH:mm') },
  { label: '操作', prop: 'operation', slot: true, fixed: 'right', width: '120px' }
]

export default {
  name: 'employeeList',
  components: { MediaPreviewer, SheetUpload, Pagination, ElfTable },
  data() {
    return {
      tableRules,
      viewerImgUrls: [],
      showViewer: false,
      list: [],
      total: 0,
      tableLoading: false,
      listQuery: {
        pageNo: 1,
        pageSize: 10
      },
      auditDialog: {
        show: false,
        auditResult: true, //默认审核通过
        row: null,
        loading: false
      },
      batchFile: '',
      batchDialogInfo: {
        show: false,
        loading: false
      }
    }
  },
  computed: {
    outsourceId() {
      this.$log(this.$store.getters)
      if (this.$store.getters.userRole === 'outsource') {
        return this.$store.getters.outsourceId
      }
      return this.$route.query.outsourceId
    },
    outsourceName() {
      if (this.$store.getters.userRole === 'outsource') {
        return this.$store.getters.outsourceName
      }
      return this.$route.query.outsourceName
    },
    type() {
      if (this.$store.getters.userRole === 'outsource') {
        return this.$store.getters.isPersonnelOutsource ? 'person' : 'enterprise'
      }
      //
      return this.$route.query.type || 'person' //enterprise  or person
    }
  },
  mounted() {
    this.queryList()
  },
  methods: {
    //批量添加提交
    sureBatchUpload() {
      this.batchDialogInfo.loading = true
      ApiOutsource.batchEmployeeAdd({ file: this.batchFile }, { contentType: XhrContentTypes.form })
        .then(() => {
          this.batchDialogInfo.loading = false
          this.$message.success('添加成功')
          this.batchDialogInfo.show = false
          this.batchFile = ''
          this.queryList()
        })
        .catch((err) => {
          this.$log.error(err)
          this.batchDialogInfo.loading = false
          err.errMsg && this.$message.error(err.errMsg)
        })
    },
    tapViewerIdCard(row) {
      this.viewerImgUrls = [row.cardPhotoFront, row.cardPhotoBack]
      this.showViewer = true
    },
    tapViewerInsurance(imgList) {
      this.viewerImgUrls = imgList
      this.showViewer = true
    },
    queryList() {
      this.tableLoading = true
      ApiOutsource.outsourceEmployeeList({ ...this.listQuery, outsourcerId: this.outsourceId })
        .then((res) => {
          this.tableLoading = false
          this.list = res.result
          this.total = res.total
        })
        .catch((err) => {
          this.tableLoading = false
          err.errMsg && this.$message.error(err.errMsg)
        })
    },
    tapBack() {
      this.$router.back()
    },
    tapEdit(row) {
      let isOutsource = this.$store.getters.userRole === 'outsource'
      const path = isOutsource ? '/outsource/employee_add_edit' : '/resource/employee_add_edit'
      this.$router.push({
        path: path,
        query: {
          employeeId: row.id,
          outsourceName: this.outsourceName,
          outsourceId: this.outsourceId,
          type: this.type //enterprise  or person
        }
      })
    },
    employeeAdd() {
      let isOutsource = this.$store.getters.userRole === 'outsource'
      const path = isOutsource ? '/outsource/employee_add_edit' : '/resource/employee_add_edit'
      this.$router.push({
        path: path,
        query: {
          outsourceName: this.outsourceName,
          outsourceId: this.outsourceId,
          type: this.type //enterprise  or person
        }
      })
    }
  }
}
</script>

<style scoped lang="scss">
.app-container {
  padding: 20px;
  .client-operation-line {
    display: flex;
    height: 60px;
    padding: 10px;
    justify-content: space-between;
    align-items: center;
    .client {
      font-weight: bold;
      font-size: 16px;
    }
  }
}
</style>
