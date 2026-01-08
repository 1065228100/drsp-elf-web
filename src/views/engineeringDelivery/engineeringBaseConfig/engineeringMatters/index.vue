<template>
  <div class="app-container main-page inspectionTemplate">
    <PageTitle :title="`工程事项（${listTotal}）`" style="padding-top: 16px;">
      <el-button v-hasPermission="'add'" size="small" type="primary" @click="tapNewOrder">添加工程事项</el-button>
    </PageTitle>
    <div class="filter-line-container">
      <el-form size="small" :model="queryForm" ref="queryRef" :inline="true">
        <FormInput v-model="queryForm.name" placeholder="请输入工程事项名称"></FormInput>
        <el-form-item>
          <el-button type="primary" @click="onSearch()">查询</el-button>
          <el-button @click="resetData()">重置</el-button>
        </el-form-item>
      </el-form>
    </div>
    <elf-table :column-rules="tableRules" :data="list" bold-head align="left" class="page-table"
      :loading="tableLoading">
      <template slot="enableStatus" slot-scope="{row}">
        <el-switch v-model="row.enableStatus" @change="changeStatus($event, row)" />
      </template>
      <template slot="operation" slot-scope="scope">
        <MenuAction :scope="scope" :menu="menuList" @info="openeditTempDialog(scope)" @delete="deleteTemp(scope)">
        </MenuAction>
      </template>
    </elf-table>
    <Pagination :total="listTotal" :pageNo.sync="queryForm.pageNo" :pageSize.sync="queryForm.pageSize"
      @pageChange="queryList" />

    <!--  添加工程事项 -->
    <AddMatterDialog ref="addMatterDialog" @success="onSearch()"></AddMatterDialog>
    <!--  编辑工程事项 -->
    <EditMatterDialog ref="editMatterDialog" @success="queryList()"></EditMatterDialog>
  </div>
</template>

<script>
import PageTitle from "@/components/pageTitle"
import ElfTable from '@/components/elfTable/index'
import Pagination from '@/components/pagination/index'
import ApiBaseConfig from '@/apis/engineeringDelivery/engineeringBaseConfig'
import { FormInput } from "@/components/form"
import { mattersTableRules } from "@/views/engineeringDelivery/engineeringBaseConfig/formdes.js"
import MenuAction from '@/components/menuAction'
import AddMatterDialog from "@/views/engineeringDelivery/engineeringBaseConfig/component/addMatterDialog.vue"
import EditMatterDialog from "@/views/engineeringDelivery/engineeringBaseConfig/component/editMatterDialog.vue"
export default {
  name: 'EngineeringMatters',
  components: {
    ElfTable,
    Pagination,
    FormInput,
    PageTitle,
    MenuAction,
    AddMatterDialog,
    EditMatterDialog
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
      tableRules: mattersTableRules,//表头
      currentOrderNo: '',
      menuList: [
        { label: '事项信息', elIcon: 'info', eventName: 'info', },
        { label: '删除事项', elIcon: 'delete', eventName: 'delete', permission: 'delete' },
      ],
    }
  },
  mounted() {
    this.queryList()
  },
  methods: {
    /// ************** 1.进场请求  **************
    //1.1进场请求 - 查询
    onSearch() {
      this.queryForm.pageNo = 1
      this.queryList()
    },
    //1.2进场请求 - 重置
    resetData() {
      this.queryForm.pageNo = 1
      this.queryForm.name = ''
      this.queryList()
    },
    //1.3进场请求 - 查询工程事项列表
    async queryList() {
      this.tableLoading = true
      try {
        const res = await ApiBaseConfig.getMatterTypePage(this.queryForm)
        this.listTotal = res.total
        this.list = res.result || []
        this.tableLoading = false
      } catch (err) {
        err.errMsg && this.$message.error(err.errMsg)
        this.tableLoading = false
      }
    },
    /// ************** 2.按钮操作  **************
    //2.1按钮操作 - 添加工程事项
    tapNewOrder() {
      this.$refs.addMatterDialog.show = true
    },
    //2.2按钮操作 - 改变启用状态
    async changeStatus(enable, item) {
      try {
        this.tableLoading = true
        await ApiBaseConfig.matterTypeStatusChange({ enable, id: item.taskTypeId })
        this.queryList()
        this.$message.success('启用状态切换成功')
      } catch (err) {
        err.errMsg && this.$message.error(err.errMsg)
        this.queryList()
        this.tableLoading = false
      }
    },
    //2.3按钮操作 - 编辑工程事项
    openeditTempDialog(scope) {
      this.$refs.editMatterDialog.init(scope.row)
    },
    //2.4按钮操作 - 删除工程事项
    async deleteTemp(scope) {
      try {
        await this.$esConfirm({ content: `确定删除该工程事项？` })
        this.tableLoading = true
        await ApiBaseConfig.matterTypeDelete({ taskTypeId: scope.row.taskTypeId })
        this.$message.success('删除成功！')
        if (this.list.length === 1 && this.queryForm.pageNo > 1) {
          this.queryForm.pageNo--
        }
        this.queryList()
      } catch (err) {
        err.errMsg && this.$message.error(err.errMsg)
        this.queryList()
        this.tableLoading = false
      }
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
