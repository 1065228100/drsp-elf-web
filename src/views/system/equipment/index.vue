<!--
 * @Author: JPF 1065228100@qq.com
 * @Date: 2024-07-01 17:56:36
 * @LastEditors: JPF 1065228100@qq.com
 * @LastEditTime: 2024-11-14 14:10:09
 * @Description: 备件管家-设备类型管理
-->
<!-- 备件管家-设备类型管理 -->
<template>
  <div class="app-container main-page monitor-template-page contentSetting">
    <div class="filter-line-container">
      <PageTitle title="货品类型管理">
        <el-button type="primary" size="small" @click="AddTypeList" v-hasPermission="'addData'"
          >添加货品类型</el-button
        ></PageTitle
      >
      <el-table v-loading="tableLoading" border :data="deviceTypeList" style="width: 100%" ref="deviceTypeTable">
        <el-table-column type="index" label="序号" width="100" />
        <el-table-column prop="groupName" label="货品类型名称" min-width="200" />
        <el-table-column prop="performanceScore" label="安装绩效(分)" min-width="200" :formatter="formatter" />
        <el-table-column prop="memo" label="货品类型描述" min-width="280" :formatter="formatter" />
        <!-- <el-table-column prop="creator" label="创建人" min-width="120" :formatter="formatter" /> -->
        <el-table-column prop="createTime" label="创建时间" min-width="250" :formatter="formatterDateTime" />
        <!-- <el-table-column prop="modifier" label="修改人" min-width="120" :formatter="formatter" /> -->
        <el-table-column prop="modifyTime" label="修改时间" min-width="250" :formatter="formatterDateTime" />

        <el-table-column prop="address" label="操作" width="100" fixed="right">
          <template slot-scope="scope">
            <MenuAction
              :scope="scope"
              :menu="menuList"
              @edit="handleEdit(scope.row)"
              @delete="handleDelete(scope.row)"
            ></MenuAction>
          </template>
        </el-table-column>
      </el-table>
    </div>
    <!-- 设备类型弹窗 -->
    <add-type-list-dialog
      v-if="addTypeListDialogVisible"
      :dialogVisible="addTypeListDialogVisible"
      @close="closeDialog"
      @success="queryList"
      :deviceTypeList="deviceTypeList"
    />
    <!-- 设备类型弹窗 -->
    <!-- 编辑设备类型弹窗 -->
    <edit-type-dialog
      v-if="editTypeDialogVisible"
      :dialogVisible="editTypeDialogVisible"
      @close="closeEditDialog"
      @success="queryList"
      :currentRow="currentRow"
    />
    <!-- 编辑设备类型弹窗 -->
  </div>
</template>

<script>
import MenuAction from '@/components/menuAction'
import ApiSystem from '@/apis/system'
import PageTitle from '@/components/pageTitle'
import AddTypeListDialog from './components/AddTypeListDialog.vue'
import EditTypeDialog from './components/EditTypeDialog.vue'
import { formatter, formatterDateTime } from '@/utils/util.js'
export default {
  components: {
    AddTypeListDialog,
    PageTitle,
    MenuAction,
    EditTypeDialog
  },
  data() {
    return {
      templateListTotal: 0,

      queryForm: {
        pageNo: 1,
        pageSize: 10,
        name: ''
      },

      menuList: [
        { label: '编辑', elIcon: 'edit', eventName: 'edit', permission: 'edit' },
        { label: '删除', elIcon: 'delete', eventName: 'delete', permission: 'delete' }
      ],
      addTypeListDialogVisible: false,
      editTypeDialogVisible: false,
      deviceTypeList: [],
      currentRow: null,
      tableLoading: false
    }
  },
  mounted() {
    this.queryList()
  },
  methods: {
    formatter,
    formatterDateTime,
    // 编辑设备类型
    handleEdit(row) {
      this.currentRow = row
      this.editTypeDialogVisible = true
    },
    // 新增设备类型
    AddTypeList() {
      this.addTypeListDialogVisible = true
    },
    // 关闭弹窗
    closeDialog() {
      this.addTypeListDialogVisible = false
    },
    // 关闭编辑设备类型弹窗
    closeEditDialog() {
      this.editTypeDialogVisible = false
    },
    // //表格操作 - 单删
    async handleDelete(row) {
      try {
        await this.$confirm(`此操作将永久删除"${row.groupName}"`, '提示', {
          confirmButtonText: '确定',
          cancelButtonText: '取消',
          type: 'warning'
        })
        this.tableLoading = true
        await ApiSystem.deleteGroupEquipmentAPI({ id: row.groupId })
        this.$message.success('已删除')
        this.queryList()
      } catch (err) {
        err.errMsg && this.$message.error(err.errMsg)
      } finally {
        this.tableLoading = false
      }
    },

    ///***************进场请求***************
    //进场请求 - 获取器材列表
    async queryList() {
      try {
        this.tableLoading = true
        const res = await ApiSystem.getEquipmentGroupList()
        this.tableLoading = false
        this.deviceTypeList = res.result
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
