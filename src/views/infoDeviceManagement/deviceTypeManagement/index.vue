<!-- 信息化-设备类型管理 -->
<template>
  <div class="app-container main-page monitor-template-page contentSetting">
    <div class="filter-line-container">
      <PageTitle title="设备类型管理" />
      <el-table :data="deviceTypeList" style="width: 100%" ref="deviceTypeTable" :v-loading="tableLoading">
        <el-table-column type="index" label="序号" width="100" />
        <el-table-column prop="equipmentCategoryName" label="名称" min-width="200" />
        <el-table-column prop="relationGroupName" label="关联设备类型" min-width="200">
          <template slot-scope="scope">
            <span>{{ scope.row.relationGroupName || '-' }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="performanceScore" label="安装绩效(分)" min-width="150">
          <template slot-scope="scope">
            <span>{{ scope.row.performanceScore || '-' }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="memo" label="描述" min-width="280">
          <template slot-scope="scope">
            <span>{{ scope.row.memo || '-' }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="address" label="操作" width="100" fixed="right">
          <template slot-scope="scope">
            <MenuAction :scope="scope" :menu="menuList" @edit="handleEdit(scope.row)"></MenuAction>
          </template>
        </el-table-column>
      </el-table>
      <!-- <pagination
        :total="templateListTotal"
        :pageNo.sync="queryParams.pageNo"
        :pageSize.sync="queryParams.pageSize"
        @pageChange="queryList"
        padding="20px 20px 0 20px"
      /> -->
    </div>

    <!-- 编辑弹窗 -->
    <EditDialog :visible.sync="editDialogVisible" :row-data="currentRow" @success="handleEditSuccess" />
  </div>
</template>

<script>
import Pagination from '@/components/pagination/contentSettingStyle'
import MenuAction from '@/components/menuAction'
import ApiOrder from '@/apis/order'

import PageTitle from '@/components/pageTitle'
import EditDialog from './components/EditDialog.vue'

export default {
  name: 'deviceTypeManagement',
  components: {
    PageTitle,
    MenuAction,
    EditDialog,
    Pagination
  },
  data() {
    return {
      templateListTotal: 0,
      menuList: [
        {
          label: '编辑',
          elIcon: 'edit',
          eventName: 'edit',
          permission: 'edit'
        }
      ],
      queryParams: {
        pageNo: 1,
        pageSize: 10
      },
      addTypeListDialogVisible: false,
      editDialogVisible: false,
      deviceTypeList: [],
      currentRow: null,
      tableLoading: false
    }
  },
  mounted() {
    this.queryList()
  },
  methods: {
    handleEdit(row) {
      this.currentRow = row
      this.editDialogVisible = true
    },

    handleEditSuccess() {
      this.queryList()
    },

    ///***************进场请求***************
    //进场请求 - 获取器材列表
    async queryList() {
      try {
        this.tableLoading = true
        const res = await ApiOrder.getInformatizationEquipmentCategoryListAPI()
        this.tableLoading = false
        this.deviceTypeList = res.result
        this.templateListTotal = res.total
      } catch (err) {
        this.tableLoading = false
        err.errMsg && this.$message.error(err.errMsg)
      }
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
