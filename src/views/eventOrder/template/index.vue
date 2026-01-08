<template>
  <div class="app-container main-page inspectionTemplate">
    <PageTitle :title="`全部模板（${listTotal}）`" style="padding-top: 16px;">
      <el-button size="small" type="primary" @click="tapNewOrder">添加巡检模板</el-button>
    </PageTitle>
    <div class="filter-line-container">
      <el-form size="small" :model="queryForm" ref="queryRef" :inline="true">
        <FormInput v-model="queryForm.name" placeholder="请输入巡检模板名称关键字"></FormInput>
        <el-form-item>
          <el-button type="primary" @click="onSearch()">查询</el-button>
          <el-button @click="resetData()">重置</el-button>
        </el-form-item>
      </el-form>
    </div>
    <elf-table :column-rules="tableRules" :data="list" bold-head align="left" class="page-table" :loading="tableLoading"
      settingHeader>
      <template slot="content" slot-scope="{row}">
        <p @click="goTemplateContent(row)" class="setContent">设置内容</p>
      </template>
      <template slot="operation" slot-scope="scope">
        <MenuAction :scope="scope" :menu="menuList" @edit="openeditTempDialog(scope)" @copy="copyTemp(scope)"
          @delete="deleteTemp(scope)">
        </MenuAction>
      </template>
    </elf-table>
    <Pagination :total="listTotal" :pageNo.sync="queryForm.pageNo" :pageSize.sync="queryForm.pageSize"
      @pageChange="queryList" />

    <!--  添加巡检模板 -->
    <AddTemDialog ref="addTemDialog" @success="onSearch()"></AddTemDialog>
    <!--  编辑巡检模板 -->
    <EditTemDialog ref="editTemDialog" @success="queryList()"></EditTemDialog>
  </div>
</template>

<script>
import PageTitle from "@/components/pageTitle"
import ElfTable from '@/components/elfTable/index'
import Pagination from '@/components/pagination/index'
import ApiInspection from '@/apis/inspection'
import { FormInput } from "@/components/form"
import { templateTableRules } from "./formdes"
import Utils from '@/utils'
import MenuAction from '@/components/menuAction'
import AddTemDialog from "./component/addTemDialog.vue"
import EditTemDialog from "./component/editTemDialog.vue"
export default {
  name: 'MonitorProcess',
  components: {
    ElfTable,
    Pagination,
    FormInput,
    PageTitle,
    MenuAction,
    AddTemDialog,
    EditTemDialog
  },
  data() {
    return {
      queryForm: {//搜索表单
        pageNo: 1,
        pageSize: 10,
        name: '',
      },
      list: [],
      listTotal: 0,
      tableLoading: false,//表格loading
      tableRules: templateTableRules,//表头
      currentOrderNo: '',
      menuList: [
        { label: '修改名称', elIcon: 'edit', eventName: 'edit', },
        { label: '复制模板', elIcon: 'document-copy', eventName: 'copy', },
        { label: '删除模板', elIcon: 'delete', eventName: 'delete', },
      ],
    }
  },
  mounted() {
    this.queryList()
  },
  methods: {
    /// ************** 进场请求  **************
    //查询
    onSearch() {
      this.queryForm.pageNo = 1
      this.queryList()
    },
    resetData() {
      this.queryForm.pageNo = 1
      this.queryForm.name = ''
      this.queryList()
    },
    //进场请求 - 查询巡检模板列表
    async queryList() {
      this.tableLoading = true
      try {
        const res = await ApiInspection.getInspectiontemplatePage(this.queryForm)
        this.listTotal = res.total
        const list = res.result || []
        list.forEach(v => {
          v.createTimeDesc = Utils.timeFormat(v.createTime, 'YYYY-MM-DD HH:mm')
        })
        this.list = list
        this.tableLoading = false
      } catch (err) {
        err.errMsg && this.$message.error(err.errMsg)
        this.tableLoading = false
      }
    },
    timeFormat(val) {
      return Utils.timeFormat(val, 'YYYY-MM-DD')
    },
    //添加巡检模板
    tapNewOrder() {
      this.$refs.addTemDialog.show = true
    },
    //编辑巡检模板
    openeditTempDialog(scope) {
      this.$refs.editTemDialog.init(scope.row)
    },
    //复制模板
    async copyTemp(scope) {
      try {
        await this.$esConfirm({ content: `确定复制当前模板？` })
        this.tableLoading = true
        await ApiInspection.inspectiontemplateCopy({
          maintainTemplateId: scope.row.id,
          maintainTemplateCopyName: scope.row.name,
        })
        this.$message.success('复制成功！')
        this.queryList()
      } catch (err) {
        err.errMsg && this.$message.error(err.errMsg)
        this.tableLoading = false
      }
    },
    //删除模板
    async deleteTemp(scope) {
      try {
        await this.$esConfirm({ content: `确定删除当前模板？` })
        this.tableLoading = true
        await ApiInspection.inspectiontemplateDelete({ maintainTemplateId: scope.row.id })
        this.$message.success('删除成功！')
        if (this.list.length === 1 && this.queryForm.pageNo > 1) {
          this.queryForm.pageNo--
        }
        this.queryList()
      } catch (err) {
        err.errMsg && this.$message.error(err.errMsg)
        this.tableLoading = false
      }
    },
    //去巡检内容模板页面
    goTemplateContent(row) {
      this.$router.push({
        path: '/inspectionTemplate/inspectionTemplateContent',
        query: { id: row.id }
      })
    }
  }
}
</script>

<style scoped lang="scss">
.inspectionTemplate {
  padding-top: 0;

  .process-page-content {
    .title-line {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      padding: 5px 0;
      flex-direction: row;
      line-height: 40px;

      .title {
        font-size: 16px;
        font-weight: bold;
      }
    }

    .filter-line-container {
      padding: 0;
      padding-top: 5px;
      padding-bottom: 5px;
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
    }

    .page-table {
      padding: 0;
    }
  }

  .setContent {
    color: #317DFF;
    cursor: pointer;
  }
}

:deep .el-input input {
  width: 400px;
}
</style>
