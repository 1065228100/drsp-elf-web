<template>
  <div class="app-container main-page temp-page">
    <div class="page-title">流程模板</div>
    <div class="page-content" v-cLoading="pageLoading">
      <template v-for="(item, index) in projectNodes">
        <div class="column" :key="index">
          <div class="title-box">
            <span>{{ item.title }}({{ getFlowList(item.prop).length }})</span>
            <i class="el-icon-plus" @click="addFlow(item)"></i>
          </div>
          <template v-for="(flow, i) in getFlowList(item.prop)">
            <div :key="i" class="flow-item">
              <div class="check-line">
                <el-switch :value="flow.status" active-color="#13ce66" inactive-color="#ff4949"
                  :active-value="projectStatus.select.val" :inactive-value="projectStatus.unselect.val"
                  @change="(val) => changeCheckbox(val, flow)" />
                <span>{{ flow.name }}({{ getFileLabel(flow.type) }} 限{{ flow.maxAmount }}个)</span>
              </div>
              <div class="operate-line">
                <el-button type="text" class="delete-btn" @click="tapDelete(flow)">删除</el-button>
              </div>
            </div>
          </template>
        </div>
      </template>
    </div>
    <el-dialog :title="dialogInfo.node && dialogInfo.node.title" :visible.sync="dialogInfo.show" width="50%"
      custom-class="contentSettingDialog" :close-on-click-modal="false">
      <temp-flow-add v-if="dialogInfo.show" :flow-info="dialogInfo.node" @success="onSuccess"
        @cancel="dialogInfo.show = false" />
    </el-dialog>
  </div>
</template>

<script>
import ApiProcess from '@/apis/process'
import TempFlowAdd from './components/tempFlowAdd'
import { FileTypes, ProcessProjectNodeList } from '../../config/enums'

const projectStatus = {
  select: { val: 1, des: '选中', key: 'select' },
  unselect: { val: 0, des: '未选中', key: 'unselect' }
}

export default {
  name: 'projectSOP',
  components: { TempFlowAdd },
  data() {
    return {
      projectStatus,
      projectNodes: ProcessProjectNodeList,
      FileTypes,
      pageLoading: false,
      approvalList: [],
      offerList: [],
      implementList: [],
      inspectList: [],
      dialogInfo: {
        show: false,
        node: null,
        list: []
      }
    }
  },
  mounted() {
    this.queryList()
  },
  methods: {
    queryList() {
      this.pageLoading = true
      ApiProcess.listGroup()
        .then((res) => {
          this.pageLoading = false
          this.setFlowList(res)
        })
        .catch((err) => {
          this.pageLoading = false
          err.errMsg && this.$message.error(err.errMsg)
        })
    },
    changeCheckbox(val, flow) {
      this.$log(val, flow)
      this.pageLoading = true
      ApiProcess.projectSwitch({ processId: flow.id, disable: !val })
        .then((res) => {
          this.pageLoading = false
          this.$log(res)
          this.$message.success(val ? '开启流程' : '关闭流程')
          this.queryList()
        })
        .catch((err) => {
          this.pageLoading = false
          err.errMsg && this.$message.error(err.errMsg)
        })
    },
    //删除流程节点
    tapDelete(flow) {
      this.$confirm('是否删除该流程', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      })
        .then(() => {
          this.pageLoading = true
          ApiProcess.projectDelete({ processId: flow.id })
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
        .catch(() => { })
    },
    getFileSuffix(types) {
      return types
    },
    getFileLabel(type) {
      return FileTypes[type] && FileTypes[type].label
    },
    setFlowList(res) {
      res = res || {}
      this.$log(ProcessProjectNodeList)
      ProcessProjectNodeList.forEach((item) => {
        const key = item.paramsKey
        const prop = item.prop
        this[prop] = res[key] || []
      })
    },
    getFlowList(key) {
      if (key && this[key] && Array.isArray(this[key])) {
        return this[key]
      }
      return []
    },
    addFlow(node) {
      // this.$log(node)
      this.dialogInfo.show = true
      this.dialogInfo.node = node
    },
    onSuccess() {
      this.dialogInfo.show = false
      this.queryList()
    }
  }
}
</script>

<style scoped lang="scss">
.temp-page {
  padding: 0;

  .page-title {
    border-bottom: 1px solid #ccc;
    padding: 10px 30px;
    height: 54px;
    line-height: 34px;
    font-size: 16px;
    font-weight: bold;
  }

  .page-content {
    padding: 30px;
    display: flex;

    .column {
      flex: 1;
      padding: 20px 40px;

      .title-box {
        height: 50px;
        line-height: 30px;
        padding: 10px 0;
        font-size: 16px;
        display: flex;
        justify-content: space-between;

        i {
          cursor: pointer;
          font-size: 20px;
          line-height: 30px;
          font-weight: bold;
        }
      }

      .flow-item {
        margin: 15px 0;
        height: 80px;
        padding: 10px;
        border: 1px solid #ddd;
        border-radius: 5px;

        .check-line {
          height: 30px;
          line-height: 30px;
          font-size: 18px;
        }

        .operate-line {
          height: 30px;
          display: flex;
          justify-content: flex-end;

          .delete-btn {
            color: #f56c6c;

            &:active {
              color: #f51c1c;
            }
          }
        }
      }
    }
  }
}
</style>
