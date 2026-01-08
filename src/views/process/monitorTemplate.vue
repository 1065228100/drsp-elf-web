<template>
  <div class="app-container main-page monitor-template-page contentSetting">
    <div class="filter-line-container">
      <el-form class="filter-line-form" size="small">
        <el-form-item>
          <el-button type="primary" @click="handleCreateButtonClick" v-hasPermission="'createTemp'">新建模板</el-button>
        </el-form-item>
      </el-form>
    </div>
    <elf-table :column-rules="tableRules" :loading="tableLoading" bold-head :data="list" align="left">
      <template slot="content" slot-scope="scope">
        <el-button type="text" @click="handleContent(scope.row)">设置内容</el-button>
      </template>
      <template slot="operation" slot-scope="scope">
        <el-button type="text" @click="handleEdit(scope.row)" v-hasPermission="'editTemp'">编辑</el-button>
        <el-button type="text" @click="handleCopy(scope.row)" v-hasPermission="'copyTemp'">复制</el-button>
        <el-button type="text" @click="handleDelete(scope.row)" v-hasPermission="'delTemp'">删除</el-button>
      </template>
    </elf-table>

    <pagination :total="templateListTotal" :pageNo.sync="pageNo" :pageSize.sync="pageSize"
      @pageChange="queryMaintainTemplate" />
    <el-dialog title="编辑模板" :visible.sync="editDialogVisible" width="400px" custom-class="contentSettingDialog"
      :close-on-click-modal="false">
      <el-input size='small' v-model="editInput" placeholder="请输入模板名称" />
      <div class="footer">
        <el-button size='small' type="primary" @click="handleEditConfirm">确定</el-button>
        <el-button size='small' @click="editDialogVisible = false">取消</el-button>
      </div>
    </el-dialog>

    <el-dialog title="新建模板" :visible.sync="createDialogVisible" width="400px" custom-class="contentSettingDialog"
      :close-on-click-modal="false">
      <el-input size='small' v-model="createInput" placeholder="请输入模板名称" />
      <div class="footer">
        <el-button size='small' type="primary" @click="handleCreateConfirm">确定</el-button>
        <el-button size='small' @click="createDialogVisible = false">取消</el-button>
      </div>
    </el-dialog>
    <el-dialog title="复制模板" :visible.sync="dialogCopy.show" width="500px" custom-class="contentSettingDialog"
      :close-on-click-modal="false">
      <el-form label-width="100px" size="small" v-if="dialogCopy.show">
        <el-form-item label="原模板名称：">
          <span>{{ dialogCopy.originTemplateName }}</span>
        </el-form-item>
        <el-form-item label="新模板名称：">
          <el-input placeholder="目标模板名称" v-model="dialogCopy.maintainTemplateName" />
        </el-form-item>
        <el-form-item>
          <el-button @click="confirmCopy" type="primary">确定</el-button>
          <el-button @click="dialogCopy.show = false">取消</el-button>
        </el-form-item>
      </el-form>
    </el-dialog>
  </div>
</template>

<script>
import ElfTable from '@/components/elfTable'
import ApiProcess from '@/apis/process'
import utils from '@/utils'
import Pagination from '@/components/pagination/contentSettingStyle'

const tableRules = [
  { label: '模板名称', prop: 'name' },
  {
    label: '创建时间',
    prop: 'createTime',
    render(v) {
      return utils.timeFormat(v, 'YYYY.MM.DD HH:MM')
    }
  },
  { label: '巡检内容', prop: 'content', slot: true },
  { label: '操作', prop: 'operation', slot: true }
]

export default {
  components: { ElfTable, Pagination },
  data() {
    return {
      tableRules,
      tableLoading: false,
      list: [],
      pageNo: 1,
      pageSize: 10,
      templateListTotal: 0,
      operatingRow: {},
      editDialogVisible: false,
      editInput: '',
      createDialogVisible: false,
      createInput: '',
      dialogCopy: {
        show: false,
        maintainTemplateId: '',
        maintainTemplateName: '',
        originTemplateName: ''
      }
    }
  },
  mounted() {
    this.queryMaintainTemplate()
  },
  methods: {
    queryMaintainTemplate() {
      this.pageLoading = true
      ApiProcess.maintainTemplatePage({ pageNo: this.pageNo, pageSize: this.pageSize })
        .then((res) => {
          this.pageLoading = false
          this.list = res.result
          this.templateListTotal = res.total
        })
        .catch((err) => {
          this.pageLoading = false
          err.errMsg && this.$message.error(err.errMsg)
        })
    },
    onSuccessQuery() {
      this.dialogCopy.show = false
      this.editDialogVisible = false
      this.createDialogVisible = false
      this.pageNo = 1
      this.queryMaintainTemplate()
    },
    handleEdit(row) {
      this.editDialogVisible = true
      this.operatingRow = row
      this.editInput = row.name || ''
    },
    handleEditConfirm() {
      ApiProcess.maintainTemplateModify({ id: this.operatingRow.id, name: this.editInput })
        .then(() => {
          this.onSuccessQuery()
          this.$message.success('已修改')
        })
        .catch((err) => {
          this.pageLoading = false
          err.errMsg && this.$message.error(err.errMsg)
        })
    },
    handleCopy(row) {
      const formData = new FormData()
      formData.append('maintainTemplateId', row.id)

      this.dialogCopy.show = true
      this.dialogCopy.maintainTemplateId = row.id
      this.dialogCopy.maintainTemplateName = row.name
      this.dialogCopy.originTemplateName = row.name
    },

    confirmCopy() {
      if (this.dialogCopy.maintainTemplateName) {
        ApiProcess.maintainTemplateCopy({
          maintainTemplateId: this.dialogCopy.maintainTemplateId,
          maintainTemplateCopyName: this.dialogCopy.maintainTemplateName
        })
          .then(() => {
            this.onSuccessQuery()
            this.$message.success('已复制')
          })
          .catch((err) => {
            this.pageLoading = false
            err.errMsg && this.$message.error(err.errMsg)
          })
      } else {
        this.$message.error('请输入复制的魔板名称')
      }
    },

    handleDelete(row) {
      this.pageLoading = true
      ApiProcess.maintainTemplateRemove({ maintainTemplateId: row.id })
        .then(() => {
          this.pageLoading = false
          this.$message.success('已删除')
          this.onSuccessQuery()
        })
        .catch((err) => {
          this.pageLoading = false
          err.errMsg && this.$message.error(err.errMsg)
        })
    },
    handleContent(row) {
      this.$perHistory.push({ key: this.$pathKeys.MonitorTemplate, query: { id: row.id } })
    },
    handleCreateButtonClick() {
      this.createDialogVisible = true
      this.createInput = ''
    },
    handleCreateConfirm() {
      ApiProcess.maintainTemplateCreate({ name: this.createInput })
        .then(() => {
          this.$message.success('已创建')
          this.onSuccessQuery()
        })
        .catch((err) => {
          this.$log.error(err)
          this.pageLoading = false
          err.errMsg && this.$message.error(err.errMsg)
        })
    }
  }
}
</script>

<style lang="scss" scoped>
.monitor-template-page {
  .elf-table-box {
    padding: 0;
  }

  .footer {
    margin-top: 20px;
    text-align: right;
  }
}
</style>
