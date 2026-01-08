<!-- 服务场景内容设置 -->
<template>
  <div class="sceneContent" v-loading="loading">
    <BackToLastPage class="backToLastPage" ref="backToLastPage" title="内容设置" :lastPageUrl="backUrl" />
    <div class="pageContent">
      <PageTitle title="服务场景内容管理"> </PageTitle>
      <!-- 产品类型 -->
      <div class="contentType left-content">
        <el-table
          height="600"
          :data="deviceTypeList"
          style="width: 100%"
          ref="deviceTypeTable"
          highlight-current-row
          @current-change="handleCurrentChange"
        >
          <el-table-column prop="date" width="180" align="center">
            <template slot="header" slot-scope="{ row }">
              <span>产品设备类型（{{ deviceTypeList.length }}）</span>
            </template>
            <el-table-column prop="name" label="名称" />
            <el-table-column prop="description" label="描述" width="180">
              <template slot-scope="scope">
                {{ scope.row.description || '-' }}
              </template>
            </el-table-column>
            <el-table-column prop="address" label="操作" width="100">
              <template slot-scope="scope">
                <MenuAction v-if="sceneId == 10000" key="delFault" :scope="scope" :menu="[]"></MenuAction>
                <MenuAction
                  v-else
                  key="delEquipment"
                  :scope="scope"
                  :menu="menuList"
                  @delEquipment="delEquipment(scope.row)"
                ></MenuAction>
              </template>
            </el-table-column>
          </el-table-column>
        </el-table>
        <el-button
          class="addBtn"
          type="primary"
          size="mini"
          :disabled="sceneId == 10000"
          v-hasPermission="'addEquipment'"
          @click="addEquipment"
          ><i class="el-icon-plus" /> 产品设备</el-button
        >
      </div>
      <!-- 产品类型 -->

      <!-- 故障类型 -->
      <div class="contentType right-content">
        <!-- 产品类型 -->
        <el-table :data="faultTypeList" style="width: 100%" height="600">
          <el-table-column prop="date" width="180" align="center">
            <template slot="header" slot-scope="{ row }">
              <span>问题故障类型（{{ faultTypeList.length }}）</span>
            </template>
            <el-table-column type="index" label="排序" width="100" />
            <el-table-column prop="name" label="名称" />
            <el-table-column prop="description" label="描述" width="180">
              <template slot-scope="scope">
                {{ scope.row.description || '-' }}
              </template>
            </el-table-column>
            <el-table-column prop="address" label="操作" width="100">
              <template slot-scope="scope">
                <MenuAction v-if="sceneId == 10000" key="delFault" :scope="scope" :menu="[]"></MenuAction>
                <MenuAction
                  v-else
                  key="delFault"
                  :scope="scope"
                  :menu="delFaultMenuList"
                  @delFaultType="delFaultType(scope.row)"
                ></MenuAction>
              </template>
            </el-table-column>
          </el-table-column>
        </el-table>
        <!-- 产品类型 -->
        <el-button
          class="addBtn"
          :disabled="sceneId == 10000"
          type="primary"
          size="mini"
          @click="addFault"
          v-hasPermission="'addFault'"
          ><i class="el-icon-plus" /> 问题故障</el-button
        >
      </div>
      <!-- 故障类型 -->
    </div>
    <!-- 弹窗 -->
    <type-list-dialog
      v-if="typeListDialogVisible"
      :type="type"
      :sceneId="sceneId"
      :pid="pid"
      :title="title"
      :dialogVisible="typeListDialogVisible"
      :faultTypeList="faultTypeList"
      :deviceTypeList="deviceTypeList"
      @close="closeDialog"
    />
    <!-- 弹窗 -->
  </div>
</template>

<script>
import ApiBaseInfo from '@/apis/baseInfo'
import PageTitle from '@/components/pageTitle'
import BackToLastPage from '@/components/backToLastPage/index'
import TypeListDialog from './components/TypeListDialog.vue'
import MenuAction from '@/components/menuAction'
export default {
  name: 'sceneContent',
  components: { BackToLastPage, PageTitle, TypeListDialog, MenuAction },
  props: {},
  data() {
    return {
      typeListDialogVisible: false,
      menuList: [
        {
          label: '删除',
          elIcon: 'delete',
          eventName: 'delEquipment',
          permission: 'delEquipment' // 权限
        }
      ],
      delFaultMenuList: [
        {
          label: '删除',
          elIcon: 'delete',
          eventName: 'delFaultType',
          permission: 'delFaultType' // 权限
        }
      ],
      deviceTypeList: [{ id: '1111' }], // 设备类型列表
      faultTypeList: [], // 故障类型列表,
      title: '添加产品设备类型',
      type: '1',
      currentRow: null,
      loading: false
    }
  },
  computed: {
    backUrl() {
      return this.$route.query.back || '/configCenter/serviceScenarios'
    },
    sceneId() {
      return this.$route.query.id
    },
    pid() {
      return this.currentRow && this.currentRow.id
    }
  },
  watch: {},
  created() {
    this.getDeviceTypeListAPI()
  },
  methods: {
    handleCurrentChange(val) {
      this.currentRow = { ...val }
      this.getFaultTypeList()
    },
    // 删除故障类型
    delFaultType(row) {
      if (!row.allowOperation) {
        return this.$message.error('该类型不支持删除')
      }
      this.delFault('2', row.id)
    },
    // 删除设备类型
    delEquipment(row) {
      if (!row.allowOperation) {
        return this.$message.error('该类型不支持删除')
      }
      this.currentRow = {}
      this.delFault('1', row.id)
    },
    // serviceSceneContentDeleteAPI
    async delFault(type, id) {
      await this.$esConfirm({ content: `确定删除当前${type == 1 ? '设备' : '故障'}类型？` })
      try {
        await ApiBaseInfo.serviceSceneContentDeleteAPI({ type, id })
        this.$message.success('删除成功')
        this.getDeviceTypeListAPI()
      } catch (error) {
        this.$esConfirm({ content: error.errMsg, showCancelButton: false })
      }
    },
    addFault() {
      if (!this.currentRow || Object.keys(this.currentRow).length === 0) return this.$message.error('请选择设备类型')

      this.title = '添加问题故障类型'
      this.type = 2
      this.typeListDialogVisible = true
    },
    addEquipment() {
      this.title = '添加产品设备类型'
      this.type = 1
      this.typeListDialogVisible = true
    },
    closeDialog() {
      this.typeListDialogVisible = false
      this.getDeviceTypeListAPI()
    },
    // 获取设备类型列表
    async getDeviceTypeListAPI() {
      try {
        this.loading = true
        const res = await ApiBaseInfo.serviceSceneContentListAPI({
          sceneId: this.sceneId,
          type: 1 //查询类型，【1-设备类型，2-故障类型】
        })

        this.deviceTypeList = res || []
        this.setCurrentRow()
      } catch (error) {
        error.errMsg && this.$message.error(error.errMsg)
      } finally {
        this.loading = false
      }
    },
    // 获取故障类型列表
    async getFaultTypeList() {
      try {
        if (!this.pid) return (this.faultTypeList = [])
        this.loading = true
        const res = await ApiBaseInfo.serviceSceneContentListAPI({
          sceneId: this.sceneId,
          pid: this.pid,
          type: 2 //查询类型，【1-设备类型，2-故障类型】
        })
        this.faultTypeList = res || []
      } catch (error) {
        error.errMsg && this.$message.error(error.errMsg)
      } finally {
        this.loading = false
      }
    },
    // 设置选中的设备类型
    setCurrentRow() {
      if (this.deviceTypeList.length > 0) {
        if (!this.currentRow || Object.keys(this.currentRow).length === 0) {
          this.currentRow = this.deviceTypeList[0]
        } else {
          const index = this.deviceTypeList.findIndex((item) => item.id === this.currentRow.id)
          this.currentRow = this.deviceTypeList[index]
        }
        this.$refs.deviceTypeTable.setCurrentRow(this.currentRow, true)
      } else {
        this.currentRow = {}
      }
      this.getFaultTypeList()
    }
  }
}
</script>

<style scoped lang="scss">
.sceneContent {
  background: transparent !important;

  .pageContent {
    margin: 20px 20px 10px 20px;
    // margin: 20px;
    padding: 20px;
    background-color: #fff;
    height: calc(100vh - 56px - 30px);
    overflow-y: auto;
  }
  .contentType {
    position: relative !important;
    margin-bottom: 20px;
  }
  .addBtn {
    // margin-left: 60px;
    position: absolute;
    right: 10px;
    top: 15px;
    z-index: 99;
  }
}
.left-content {
  float: left;
  width: 48%;
}
.right-content {
  float: right;
  width: 52%;
}
</style>
