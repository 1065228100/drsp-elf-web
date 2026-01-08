<!-- 服务场景 -->
<template>
  <div class="app-container main-page monitor-process-page contentSetting">
    <PageTitle :title="`报修服务场景(${total})`">
      <el-button size="small" type="primary" @click="addScene" v-hasPermission="'addScene'">添加服务场景</el-button>
    </PageTitle>

    <el-form @submit.native.prevent :inline="true" :model="formInline" size="mini" class="demo-form-inline">
      <el-form-item label="">
        <el-input v-model="formInline.keyword" placeholder="请输入关键字"></el-input>
      </el-form-item>
      <el-form-item>
        <el-button type="primary" @click="handleSubmit">查询</el-button>
        <el-button type="" @click="handleReset">重置</el-button>
      </el-form-item>
    </el-form>
    <!-- 表格 -->
    <el-table :data="tableData" style="width: 100%" v-loading="tableLoading" key="performance">
      <el-table-column prop="sceneNo" label="编号" />
      <el-table-column prop="sceneName" label="名称" />
      <el-table-column prop="memo" label="描述">
        <template slot-scope="{ row }">
          {{ row.memo || '--' }}
        </template>
      </el-table-column>
      <el-table-column prop="rankNo" label="服务场景设置">
        <template slot-scope="{ row }">
          <el-button type="text" style="color: #317dff" @click="reloadPage(row)">内容设置 </el-button>
        </template>
      </el-table-column>
      <el-table-column prop="rankNo" label="操作">
        <template slot-scope="scope">
          <MenuAction v-if="!scope.row.allowOperation" :scope="scope" :menu="[]"></MenuAction>
          <MenuAction
            v-else
            :scope="scope"
            :menu="menuList"
            @delScene="delScene(scope.row)"
            @editScene="editScene(scope.row)"
          ></MenuAction>
        </template>
      </el-table-column>
    </el-table>
    <!-- 表格 -->
    <!-- 页码 -->
    <pagination
      :total="total"
      :pageNo.sync="formInline.pageNo"
      :pageSize.sync="formInline.pageSize"
      @pageChange="getTableList"
    />
    <!-- 页码 -->

    <!-- 弹窗 -->
    <scenarios-dialog v-if="dialogVisible" :dialogVisible="dialogVisible" :formObj="formObj" @close="closeDialog" />
    <!-- 弹窗 -->
  </div>
</template>

<script>
import ApiBaseInfo from '@/apis/baseInfo'
import PageTitle from '@/components/pageTitle'
import MenuAction from '@/components/menuAction'
import Pagination from '@/components/pagination/contentSettingStyle'
import ScenariosDialog from './components/ScenariosDialog.vue'
export default {
  name: 'serviceScenarios',
  components: { PageTitle, MenuAction, Pagination, ScenariosDialog },
  props: {},
  data() {
    return {
      total: 0,
      formInline: { keyword: '', pageNo: 1, pageSize: 10 },
      formObj: {},
      tableLoading: false,
      tableData: [],
      menuList: [
        {
          label: '编辑',
          elIcon: 'edit',
          eventName: 'editScene',
          permission: 'editScene' // 权限
        },
        {
          label: '删除',
          elIcon: 'delete',
          eventName: 'delScene',
          permission: 'delScene' // 权限
        }
      ],
      dialogVisible: false
    }
  },
  computed: {},
  watch: {},
  created() {
    this.getTableList()
  },
  methods: {
    handleReset() {
      this.formInline.pageNo = 1
      this.formInline.keyword = ''
      this.getTableList()
    },
    handleSubmit() {
      this.formInline.pageNo = 1
      this.getTableList()
    },
    closeDialog() {
      this.dialogVisible = false
      this.handleSubmit()
    },
    editScene(row) {
      if (!row.allowOperation) {
        return this.$message.error('该场景不支持编辑')
      }
      this.dialogVisible = true
      this.formObj = { ...row, name: row.sceneName }
    },
    addScene() {
      this.formObj = {}
      this.dialogVisible = true
    },
    async delScene(row) {
      if (!row.allowOperation) {
        return this.$message.error('该场景不支持删除')
      }

      await this.$esConfirm({ content: `确定删除当前服务场景？` })
      try {
        await ApiBaseInfo.serviceSceneDeleteAPI({ id: row.id })
        this.$message.success('删除成功')
        this.getTableList()
      } catch (error) {
        this.$esConfirm({ content: error.errMsg, showCancelButton: false })
      }
    },
    reloadPage(row) {
      const query = { id: row.id }
      this.$perHistory.push({
        key: this.$pathKeys.SceneContent,
        query
      })
    },

    async getTableList() {
      try {
        this.tableLoading = true
        const { result, total } = await ApiBaseInfo.serviceScenePageAPI(this.formInline)

        this.tableData = result || []
        this.total = total
      } catch (error) {
        error.errMsg && this.$message.error(error.errMsg)
      } finally {
        this.tableLoading = false
      }
    }
  }
}
</script>

<style scoped></style>
